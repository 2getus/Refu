{activeModule.macroGroups && (
  <div style={{ width: '100%' }}>
    <label className="rf-label">Area clinica</label>
    <div
      role="group"
      aria-label="Macro gruppi clinici"
      className="rf-macro-bar"
    >
      {Object.values(activeModule.macroGroups).map((grp) => {
        const isSelected = activeMacroGroup === grp.id;
        return (
          <button
            key={grp.id}
            type="button"
            aria-pressed={isSelected}
            aria-label={grp.label}
            data-tooltip={grp.label}
            title={grp.label}
            className={`rf-btn rf-icon-only-btn ${isSelected ? 'active' : 'ghost'}`}
            onClick={() => {
              setActiveMacroGroup(grp.id);
              const nextKey = resolveIndicationKeyForMacro(
                grp.id,
                `${anamnesis}\n${bladderNotes}`,
                activeModule
              );
              setIndicationKey(nextKey);
              setRefined(null);
            }}
          >
            <span aria-hidden="true">{grp.icon}</span>
          </button>
        );
      })}
    </div>
  </div>
)}
