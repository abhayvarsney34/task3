import formConfig from "./Components/formConfig";
import { useFormEngine } from "./Components/useFormEngine";
import FieldRenderer from "./Components/FeildRenderer";

function App() {
  const { state, updateField, resetForm, isFormValid } = useFormEngine(formConfig);

  function handleSubmit(e) {
    e.preventDefault(); //  page reload rokta hai

    // Sirf visible fields ka data
    const submittedData = {};

    formConfig.fields.forEach(field => {
      if (state.visibility[field.id]) {
        submittedData[field.id] = state.values[field.id];
      }
    });

    console.log("SUBMITTED DATA ", submittedData);
    alert("Form submitted! Check console.");
  }

  const visibleFields = formConfig.fields.filter(f => state.visibility[f.id]);
  const validVisibleCount = visibleFields.filter(f => state.validity[f.id]).length;
  const totalVisibleCount = visibleFields.length;
  const percent = totalVisibleCount ? Math.round((validVisibleCount / totalVisibleCount) * 100) : 0;

  return (
    <div className="container">
      <div className="card">
        <h2>Dynamic Form</h2>
        <p className="sub">Config-driven fields, rules and validation</p>

        <div className="progress-label">
          <span>Form completion</span>
          <span>{validVisibleCount}/{totalVisibleCount}</span>
        </div>
        <div className="progress">
          <div className="progress-bar" style={{ width: `${percent}%` }} />
        </div>

        <form onSubmit={handleSubmit}>
        {formConfig.fields.map(field =>
          state.visibility[field.id] ? (
            <FieldRenderer
              key={field.id}
              field={field}
              value={state.values[field.id]}
              error={state.errors[field.id]}
              onChange={value => updateField(field.id, value)}
            />
          ) : null
        )}

          <div className="actions">
            <button className="btn btn-primary" type="submit" disabled={!isFormValid}>
              {formConfig.submit.label}
            </button>
            <button className="btn btn-secondary" type="button" onClick={resetForm}>
              Reset
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default App;
