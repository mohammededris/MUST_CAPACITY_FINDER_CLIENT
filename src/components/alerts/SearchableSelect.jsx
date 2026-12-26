export function SearchableSelect({
  id,
  name = id,
  value,
  options,
  placeholder,
  onChange,
  disabled,
  isLoading = false,
}) {
  const listId = `${id}-options`;

  return (
    <>
      <input
        className={`search-select ${isLoading ? "is-skeleton" : ""}`}
        type="search"
        id={id}
        name={name}
        list={listId}
        value={value}
        onChange={onChange}
        placeholder={isLoading ? "Loading..." : placeholder}
        autoComplete="off"
        required
        disabled={disabled}
        aria-busy={isLoading}
      />
      <datalist id={listId}>
        {options.map((option) => (
          <option key={option} value={option} />
        ))}
      </datalist>
    </>
  );
}
