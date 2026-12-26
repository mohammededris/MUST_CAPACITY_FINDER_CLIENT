import {
  getCountries,
  getCountryCallingCode,
  parsePhoneNumberFromString,
} from "libphonenumber-js";

const countryDisplayNames = new Intl.DisplayNames(["en"], {
  type: "region",
});

export const countries = getCountries()
  .map((country) => ({
    code: country,
    name: countryDisplayNames.of(country) ?? country,
    callingCode: getCountryCallingCode(country),
  }))
  .sort((first, second) => first.name.localeCompare(second.name));

export const searchCachePrefix = "must-capacity-search";

export const readSearchCache = (key) => {
  try {
    const cachedValue = sessionStorage.getItem(key);
    const parsedValue = cachedValue ? JSON.parse(cachedValue) : null;
    return Array.isArray(parsedValue) ? parsedValue : null;
  } catch {
    sessionStorage.removeItem(key);
    return null;
  }
};

export const writeSearchCache = (key, value) => {
  sessionStorage.setItem(key, JSON.stringify(value));
};

export const normalizePhoneForApi = (value, country) => {
  const phoneNumber = parsePhoneNumberFromString(value, country);

  if (!phoneNumber || !phoneNumber.isValid()) {
    throw new Error(
      "Please enter a valid phone number for the selected country.",
    );
  }

  return phoneNumber.number.replace(/\D/g, "");
};

export const getApiErrorMessage = async (response, fallbackMessage) => {
  const responseText = await response.text().catch(() => "");

  if (responseText) {
    try {
      const data = JSON.parse(responseText);
      const validationErrors = Array.isArray(data.errors)
        ? data.errors
            .map((error) => error.message || error.msg || error)
            .join(", ")
        : null;

      if (data.message || data.error || validationErrors) {
        return data.message || data.error || validationErrors;
      }
    } catch {
      return responseText.trim();
    }
  }

  return `${fallbackMessage} (HTTP ${response.status})`;
};
