import { useState, useEffect, useMemo } from "react";

function buildDependencyMap(fields) {
  const map = {};
  fields.forEach(field => {
    map[field.id] = [];
  });
  fields.forEach(field => {
    if (field.visibleWhen && field.visibleWhen.field) {
      const target = field.visibleWhen.field;
      if (map[field.id]) {
        map[field.id].push(target);
      }
    }
  });
  return map;
}

function detectCyclicFields(dependencyMap) {
  const visited = {};
  const stack = {};
  const cyclic = new Set();

  function dfs(node) {
    if (stack[node]) {
      cyclic.add(node);
      return;
    }
    if (visited[node]) {
      return;
    }
    visited[node] = true;
    stack[node] = true;
    const neighbors = dependencyMap[node] || [];
    neighbors.forEach(neighbor => {
      dfs(neighbor);
    });
    stack[node] = false;
  }

  Object.keys(dependencyMap).forEach(node => {
    if (!visited[node]) {
      dfs(node);
    }
  });

  return cyclic;
}

function getDefaultValue(field) {
  if (field.type === "checkbox") {
    return field.defaultValue ?? false;
  }
  if (field.defaultValue !== undefined) {
    return field.defaultValue;
  }
  return "";
}

function evaluateFormState(config, values, cyclicFields) {
  const visibility = {};
  const errors = {};
  const validity = {};

  config.fields.forEach(field => {
    if (cyclicFields.has(field.id) || !field.visibleWhen) {
      visibility[field.id] = true;
    } else {
      const { field: dep, equals } = field.visibleWhen;
      visibility[field.id] = values[dep] === equals;
    }

    if (!visibility[field.id]) {
      errors[field.id] = null;
      validity[field.id] = true;
    } else {
      const value = values[field.id];
      const rules = field.validation || {};

      let fieldIsValid = true;
      let fieldError = null;

      if (rules.required) {
        if (field.type === "checkbox") {
          if (!value) {
            fieldIsValid = false;
            fieldError = rules.message;
          }
        } else if (value === undefined || value === null || value === "") {
          fieldIsValid = false;
          fieldError = rules.message;
        }
      }

      if (fieldIsValid && rules.pattern) {
        const regex = new RegExp(rules.pattern);
        if (!regex.test(value || "")) {
          fieldIsValid = false;
          fieldError = rules.message;
        }
      }

      errors[field.id] = fieldError;
      validity[field.id] = fieldIsValid;
    }
  });

  return { visibility, errors, validity };
}

export function useFormEngine(config) {
  const dependencyMap = useMemo(
    () => buildDependencyMap(config.fields),
    [config.fields]
  );

  const cyclicFields = useMemo(
    () => detectCyclicFields(dependencyMap),
    [dependencyMap]
  );

  const [state, setState] = useState(() => {
    const initialValues = {};
    config.fields.forEach(field => {
      initialValues[field.id] = getDefaultValue(field);
    });
    const { visibility, errors, validity } = evaluateFormState(
      config,
      initialValues,
      cyclicFields
    );
    return {
      values: initialValues,
      visibility,
      errors,
      validity
    };
  });

  useEffect(() => {
    const { visibility, errors, validity } = evaluateFormState(
      config,
      state.values,
      cyclicFields
    );
    setState(prev => ({
      ...prev,
      visibility,
      errors,
      validity
    }));
  }, [config, state.values, cyclicFields]);

  function updateField(id, value) {
    setState(prev => ({
      ...prev,
      values: {
        ...prev.values,
        [id]: value
      }
    }));
  }

  function resetForm() {
    setState(prev => {
      const resetValues = {};
      config.fields.forEach(field => {
        resetValues[field.id] = getDefaultValue(field);
      });
      const { visibility, errors, validity } = evaluateFormState(
        config,
        resetValues,
        cyclicFields
      );
      return {
        ...prev,
        values: resetValues,
        visibility,
        errors,
        validity
      };
    });
  }

  const isFormValid =
    Object.keys(state.validity).length > 0 &&
    Object.keys(state.validity).every(
      key => !state.visibility[key] || state.validity[key]
    );

  return {
    state,
    updateField,
    resetForm,
    isFormValid
  };
}
