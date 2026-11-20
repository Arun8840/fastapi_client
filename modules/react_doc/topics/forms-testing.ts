import type { DocTopic } from "../types";

const formsTestingTopic: DocTopic = {
  id: "forms-testing-guides",
  title: "Forms and Testing in React",
  category: "React",
  summary:
    "Controlled and uncontrolled forms, React Hook Form, schema validation with Zod, and component tests with Jest and React Testing Library.",
  items: [
    {
      id: "forms-testing-react-forms",
      title: "Forms in React",
      purpose:
        "Manage user input with controlled state or read values from the DOM with FormData when the form is submitted.",
      advantages: [
        "Controlled inputs make the current value available for instant validation and dependent fields",
        "Uncontrolled inputs avoid a render on every keystroke",
        "FormData works natively with React 19 form actions and server functions",
        "Standard HTML attributes provide built-in validation and accessibility semantics",
      ],
      disadvantages: [
        "Controlled forms re-render on every change and need boilerplate for many fields",
        "Deriving state from props needs care to avoid stale or overwritten values",
        "Manual validation logic grows quickly and is easy to duplicate",
        "Mixing controlled and uncontrolled patterns on one input causes confusing behavior",
      ],
      whenToUse: [
        "Small forms with a few fields and simple validation",
        "Fields that depend on each other or need live formatting",
        "FormData-based submissions with React 19 actions",
      ],
      whenNotToUse: [
        "Large forms with many fields and complex validation rules",
        "Forms that need field-level error and touched state management",
        "Cases where every keystroke triggers expensive sibling renders",
      ],
      code: `"use client";

import { useState, type FormEvent } from "react";

type Profile = { name: string; email: string };

export default function ProfileForm() {
  const [profile, setProfile] = useState<Profile>({ name: "", email: "" });
  const [submitted, setSubmitted] = useState<Profile | null>(null);

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    setSubmitted({
      name: String(form.get("name") ?? ""),
      email: String(form.get("email") ?? ""),
    });
  };

  return (
    <form onSubmit={handleSubmit}>
      <label>
        Name
        <input
          name="name"
          value={profile.name}
          onChange={(event) =>
            setProfile((current) => ({ ...current, name: event.target.value }))
          }
        />
      </label>
      <label>
        Email
        <input
          name="email"
          type="email"
          value={profile.email}
          onChange={(event) =>
            setProfile((current) => ({ ...current, email: event.target.value }))
          }
        />
      </label>
      <button type="submit">Save</button>
      {submitted ? <p>Saved {submitted.name}</p> : null}
    </form>
  );
}
`,
      language: "tsx",
      interviewQ: {
        question:
          "When would you choose a controlled versus an uncontrolled input?",
        answer:
          "A controlled input reads its value from state and updates through onChange, so the UI can react to every keystroke for live validation, formatting, or dependent fields, at the cost of a render per change. An uncontrolled input keeps its own DOM value and is read on submit through FormData or a ref, which is cheaper and works well with React 19 form actions. Pick one style per field; mixing value and defaultValue semantics leads to React warnings and unpredictable behavior.",
      },
      difficulty: "junior",
    },
    {
      id: "forms-testing-react-hook-form",
      title: "React Hook Form",
      purpose:
        "Manage form state, validation, errors, and submission with refs and subscriptions instead of storing every keystroke in React state.",
      advantages: [
        "Minimal re-renders because inputs are registered through refs and native events",
        "Built-in formState with errors, touched fields, dirty state, and isSubmitting",
        "register returns the props an input needs, keeping field markup short",
        "Controller and useController integrate with controlled third-party inputs",
      ],
      disadvantages: [
        "Another library and mental model compared with plain controlled inputs",
        "Registered fields are uncontrolled, which surprises developers used to value state",
        "Complex conditional fields need careful unregister and default value handling",
        "Validation rules in register can drift from server-side rules",
      ],
      whenToUse: [
        "Forms with many fields or frequent validation",
        "Applications where render cost during typing matters",
        "Teams that want field-level errors and touched state out of the box",
      ],
      whenNotToUse: [
        "A one-field search box or a very small form",
        "When the form is entirely driven by server-rendered actions",
        "Teams unwilling to add another dependency for simple behavior",
      ],
      code: `"use client";

import { useForm } from "react-hook-form";

type LoginValues = { email: string; password: string };

export default function LoginForm() {
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
    reset,
  } = useForm<LoginValues>({
    defaultValues: { email: "", password: "" },
  });

  const onSubmit = async (values: LoginValues) => {
    await new Promise((resolve) => setTimeout(resolve, 300));
    console.log("submit", values.email, values.password.length);
    reset();
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)}>
      <label>
        Email
        <input
          type="email"
          {...register("email", { required: "Email is required" })}
        />
      </label>
      {errors.email ? <p role="alert">{errors.email.message}</p> : null}
      <label>
        Password
        <input
          type="password"
          {...register("password", {
            required: "Password is required",
            minLength: { value: 8, message: "Use at least 8 characters" },
          })}
        />
      </label>
      {errors.password ? <p role="alert">{errors.password.message}</p> : null}
      <button type="submit" disabled={isSubmitting}>
        Sign in
      </button>
    </form>
  );
}
`,
      language: "tsx",
      interviewQ: {
        question:
          "Why does React Hook Form not re-render on every keystroke, and what does register return?",
        answer:
          "It registers inputs with refs and listens to native events outside React state, keeping values in an internal store. Only components subscribed through formState or useWatch re-render when the relevant slice changes. register returns name, onChange, onBlur, and ref props that you spread onto the input. handleSubmit runs validation and only calls your callback with values when the form is valid; for controlled UI libraries use Controller instead.",
      },
      difficulty: "mid",
    },
    {
      id: "forms-testing-zod-validation",
      title: "Validation with Zod and resolvers",
      purpose:
        "Define one typed schema for form data and connect it to React Hook Form through @hookform/resolvers/zod.",
      advantages: [
        "A single typed schema infers the form value type and documents the rules",
        "The same schema can be reused on the server for defense in depth",
        "Resolver maps Zod issues to React Hook Form error paths automatically",
        "Validation mode controls whether errors appear on blur, change, or submit",
      ],
      disadvantages: [
        "Adds Zod and resolver dependencies plus schema construction overhead",
        "Input and output types can diverge when using transforms or coercion",
        "Async cross-field checks need extra care to avoid race conditions",
        "Client validation is never a security boundary on its own",
      ],
      whenToUse: [
        "Forms with several fields and non-trivial rules",
        "Projects that share validation between client and server",
        "Teams that want type inference from one source of truth",
      ],
      whenNotToUse: [
        "Trivial forms where a required attribute is enough",
        "When bundle size is extremely constrained",
        "Cases where server-only validation is the only requirement",
      ],
      code: `"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { z } from "zod";

const schema = z.object({
  email: z.string().email("Enter a valid email"),
  password: z
    .string()
    .min(8, "Use at least 8 characters")
    .regex(/[0-9]/, "Include a number"),
  age: z.number().int().min(18, "Must be 18 or older"),
});

type Values = z.infer<typeof schema>;

export default function ZodForm() {
  const {
    register,
    handleSubmit,
    formState: { errors, isValid },
  } = useForm<Values>({
    resolver: zodResolver(schema),
    mode: "onChange",
    defaultValues: { email: "", password: "", age: 18 },
  });

  const onSubmit = (values: Values) => {
    console.log("valid", values.email, values.age);
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)}>
      <input {...register("email")} aria-label="Email" />
      {errors.email ? <p role="alert">{errors.email.message}</p> : null}
      <input {...register("password")} type="password" aria-label="Password" />
      {errors.password ? <p role="alert">{errors.password.message}</p> : null}
      <input {...register("age", { valueAsNumber: true })} type="number" aria-label="Age" />
      {errors.age ? <p role="alert">{errors.age.message}</p> : null}
      <button type="submit" disabled={!isValid}>
        Submit
      </button>
    </form>
  );
}
`,
      language: "tsx",
      interviewQ: {
        question:
          "Where should validation live, and what does a Zod resolver actually do?",
        answer:
          "The schema is the single source of truth and can run both in the browser for fast feedback and on the server because client checks can be bypassed. zodResolver adapts a Zod schema to React Hook Form's resolver contract: it parses the values and returns either { values } or { errors } keyed by field path, which drives formState.errors and isValid. The mode option decides when validation runs, and transforms or coercion can make the schema's input type differ from its output type, so mind the generics.",
      },
      difficulty: "mid",
    },
    {
      id: "forms-testing-jest-rtl",
      title: "Jest and React Testing Library",
      purpose:
        "Test React components through the way users interact with them using accessible queries and realistic events.",
      advantages: [
        "Queries by role and label encourage accessible markup and survive refactors",
        "userEvent simulates realistic typing, clicking, and tabbing",
        "findBy and waitFor handle asynchronous updates without arbitrary timeouts",
        "Testing behavior instead of implementation details keeps tests useful after rewrites",
      ],
      disadvantages: [
        "Accessible queries fail on poorly labeled UI, which can feel like test friction",
        "Async tests need careful waiting to avoid flaky results",
        "Jest with modern ESM or Next.js builds can need extra configuration",
        "Thousands of DOM-based tests can be slower than unit tests",
      ],
      whenToUse: [
        "Testing form submissions, validation messages, and loading states",
        "Verifying that interactions produce the expected visible outcome",
        "Regression tests around bugs reported by users",
      ],
      whenNotToUse: [
        "Testing pure utility functions, where plain Jest tests are faster",
        "Asserting internal state, props, or implementation details",
        "Snapshotting large trees without a specific behavior to protect",
      ],
      code: `import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import "@testing-library/jest-dom";
import SignupForm from "./SignupForm";

describe("SignupForm", () => {
  test("shows a validation error and does not submit an empty email", async () => {
    const user = userEvent.setup();
    const onSubmit = jest.fn();
    render(<SignupForm onSubmit={onSubmit} />);

    const email = screen.getByLabelText(/email/i);
    await user.clear(email);
    await user.click(screen.getByRole("button", { name: /submit/i }));

    expect(await screen.findByRole("alert")).toHaveTextContent(
      "Email is required"
    );
    expect(onSubmit).not.toHaveBeenCalled();
  });

  test("submits the typed email", async () => {
    const user = userEvent.setup();
    const onSubmit = jest.fn();
    render(<SignupForm onSubmit={onSubmit} />);

    await user.type(screen.getByLabelText(/email/i), "dev@example.com");
    await user.click(screen.getByRole("button", { name: /submit/i }));

    await waitFor(() => {
      expect(onSubmit).toHaveBeenCalledWith({ email: "dev@example.com" });
    });
  });
});
`,
      language: "tsx",
      interviewQ: {
        question:
          "Why prefer role and label queries over test ids, and how do you test async UI?",
        answer:
          "Role and label queries find elements the way users and assistive technology do, so they keep working when markup or class names change, while test ids only assert implementation details. Use getByRole or getByLabelText for immediate elements, findBy for something that appears later, and waitFor when asserting several asynchronous effects. userEvent is preferred over fireEvent because it dispatches the sequence of real browser events, and network calls should be mocked at the boundary rather than rendered components being mocked.",
      },
      difficulty: "mid",
    },
  ],
};

export default formsTestingTopic;
