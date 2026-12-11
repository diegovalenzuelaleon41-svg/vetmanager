import React, { useEffect, useId, useRef, useState } from 'react';
import { Check, ChevronDown, Search } from 'lucide-react';
import { OTHER_SPECIES, speciesGroups, speciesLabels } from './species-data';

const normalize = (text) => text.toLowerCase().normalize('NFD').replace(/\p{Diacritic}/gu, '').trim();

export function SpeciesSelect({ value, onChange, error, triggerRef: externalTriggerRef }) {
  const id = useId();
  const labelId = `${id}-label`;
  const valueId = `${id}-value`;
  const listId = `${id}-list`;
  const errorId = `${id}-error`;
  const optionId = (key) => `${id}-option-${key}`;
  const searchRef = useRef(null);
  const localTriggerRef = useRef(null);
  const triggerRef = externalTriggerRef || localTriggerRef;
  const activeOptionRef = useRef(null);
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [activeIndex, setActiveIndex] = useState(0);
  const filter = normalize(query);
  const groups = speciesGroups.map((group) => ({
    ...group, options: group.options.filter(([, label]) => normalize(label).includes(filter)),
  })).filter(({ options }) => options.length);
  const options = groups.flatMap((group) => group.options);
  const activeValue = options[activeIndex]?.[0];

  useEffect(() => {
    if (open) searchRef.current?.focus();
  }, [open]);

  useEffect(() => {
    if (open) activeOptionRef.current?.scrollIntoView({ block: 'nearest' });
  }, [open, activeValue]);

  function showOptions(fromEnd = false) {
    const all = [...speciesLabels.keys()];
    setQuery('');
    setActiveIndex(value ? all.indexOf(value) : fromEnd ? all.length - 1 : 0);
    setOpen(true);
  }

  function closeOptions() {
    setOpen(false);
    triggerRef.current?.focus();
  }

  function selectOption(key) {
    onChange(key);
    closeOptions();
  }

  function handleSearchKey(event) {
    if (event.nativeEvent.isComposing) return;
    switch (event.key) {
      case 'ArrowDown':
      case 'ArrowUp':
        event.preventDefault();
        if (options.length) {
          const offset = event.key === 'ArrowDown' ? 1 : -1;
          setActiveIndex((index) => (index + offset + options.length) % options.length);
        }
        break;
      case 'Enter':
        event.preventDefault();
        if (activeValue) selectOption(activeValue);
        break;
      case 'Escape':
        event.preventDefault();
        event.stopPropagation();
        closeOptions();
        break;
    }
  }

  return (
    <div className="species-select tw:relative tw:grid tw:gap-1"
      onBlur={(event) => { if (!event.currentTarget.contains(event.relatedTarget)) setOpen(false); }}>
      <span className="tw:font-semibold" id={labelId}>Especie (obligatoria)</span>
      <button ref={triggerRef} type="button" aria-expanded={open} aria-haspopup="listbox"
        aria-labelledby={`${labelId} ${valueId}`} aria-controls={open ? listId : undefined}
        aria-invalid={error ? true : undefined} aria-describedby={error ? errorId : undefined}
        className="species-trigger tw:flex tw:min-h-11 tw:w-full tw:items-center tw:justify-between tw:gap-2 tw:rounded-lg tw:border tw:border-gray-300 tw:bg-white tw:px-3 tw:py-2 tw:text-left"
        onClick={() => { if (open) closeOptions(); else showOptions(); }}
        onKeyDown={(event) => {
          if (!open && ['ArrowDown', 'ArrowUp', 'Enter'].includes(event.key)) {
            event.preventDefault();
            showOptions(event.key === 'ArrowUp');
          }
        }}>
        <span id={valueId}>{speciesLabels.get(value) || 'Selecciona una especie'}</span>
        <ChevronDown aria-hidden="true" />
      </button>
      {error && <p className="form-error" id={errorId} role="alert">{error}</p>}
      {open && (
        <div className="species-popup tw:rounded-lg tw:border tw:border-gray-300 tw:bg-white tw:p-2 tw:shadow-lg">
          <div className="species-search tw:flex tw:items-center tw:gap-2">
            <Search aria-hidden="true" />
            <input ref={searchRef} type="text" role="combobox" aria-label="Buscar especie"
              aria-expanded="true" aria-autocomplete="list" aria-controls={listId}
              aria-activedescendant={activeValue ? optionId(activeValue) : undefined}
              placeholder="Buscar especie" autoComplete="off" value={query}
              onChange={(event) => { setQuery(event.target.value); setActiveIndex(0); }}
              onKeyDown={handleSearchKey} />
          </div>
          <div id={listId} role="listbox" aria-labelledby={labelId} className="species-options tw:overflow-y-auto">
            {groups.map((group) => (
              <div key={group.label} role="group" aria-label={group.label}>
                <div aria-hidden="true" className="tw:px-2 tw:pt-2 tw:pb-1 tw:text-xs tw:font-semibold tw:text-brand-green">{group.label}</div>
                {group.options.map(([key, label]) => (
                  <div id={optionId(key)} key={key} role="option" aria-selected={value === key}
                    ref={key === activeValue ? activeOptionRef : null}
                    data-active={key === activeValue}
                    className="species-option tw:flex tw:min-h-10 tw:cursor-pointer tw:items-center tw:justify-between tw:gap-2 tw:rounded-md tw:px-2 tw:py-1.5"
                    onMouseDown={(event) => event.preventDefault()} onClick={() => selectOption(key)}>
                    {label}{value === key && <Check aria-hidden="true" />}
                  </div>
                ))}
              </div>
            ))}
          </div>
          <p className={options.length ? 'portal-visually-hidden' : 'tw:p-2'} role="status">
            {options.length ? `Opciones disponibles: ${options.length}.` : 'No encontramos especies con esa búsqueda.'}
          </p>
        </div>
      )}
    </div>
  );
}

export function PetSpeciesField({ form }) {
  const [species, setSpecies] = useState('');
  const [error, setError] = useState('');
  const triggerRef = useRef(null);

  useEffect(() => {
    function validate(event) {
      if (species) return;
      event.preventDefault();
      setError('Selecciona una especie.');
      triggerRef.current.focus();
    }
    form.addEventListener('submit', validate);
    return () => form.removeEventListener('submit', validate);
  }, [form, species]);

  return (
    <div className="tw:grid tw:gap-2">
      <SpeciesSelect value={species} onChange={(next) => { setSpecies(next); setError(''); }} error={error} triggerRef={triggerRef} />
      <input type="hidden" name="species" value={species} />
      {species === OTHER_SPECIES && (
        <label>Especifica la especie
          <input type="text" name="customSpecies" required maxLength={60} />
        </label>
      )}
    </div>
  );
}
