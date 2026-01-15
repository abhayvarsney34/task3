const formConfig = {
  submit: {
    label: "Submit"
  },
  fields: [
    {
      id: "employmentStatus",
      type: "select",
      label: "Employment Status",
      options: ["Employed", "Unemployed"],
      validation: {
        required: true,
        message: "Employment status required"
      }
    },
    {
      id: "currentlyEmployed",
      type: "checkbox",
      label: "Currently Employed",
      visibleWhen: {
        field: "employmentStatus",
        equals: "Employed"
      },
      validation: {
        required: true,
        message: "Please confirm your employment status"
      }
    },
    {
      id: "companyName",
      type: "text",
      label: "Company Name",
      visibleWhen: {
        field: "employmentStatus",
        equals: "Employed"
      },
      validation: {
        required: true,
        message: "Company name required"
      }
    },
    {
      id: "email",
      type: "email",
      label: "Email",
      validation: {
        required: true,
        message: "Valid email required",
        pattern: "^\\S+@\\S+\\.\\S+$"
      }
    }
  ]
};

export default formConfig;
