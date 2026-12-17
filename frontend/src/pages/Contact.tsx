import { useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { ArrowUpRight, CheckCircle, Send } from "lucide-react";
import { api, portfolio } from "../services/content";
const schema = z.object({
  name: z.string().trim().min(1, "Please enter your name.").max(100),
  email: z.email("Enter a valid email address.").max(254),
  organization: z.string().max(150),
  subject: z.string().trim().min(1, "Please add a subject.").max(160),
  message: z
    .string()
    .trim()
    .min(20, "Please write at least 20 characters.")
    .max(5000),
  website: z.string().max(200),
});
type Fields = z.infer<typeof schema>;
export default function Contact() {
  const reduced = useReducedMotion();
  const [success, setSuccess] = useState(false);
  const [failure, setFailure] = useState("");
  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<Fields>({ defaultValues: { organization: "", website: "" } });
  const submit = handleSubmit(async (values) => {
    setFailure("");
    const parsed = schema.safeParse(values);
    if (!parsed.success) {
      for (const issue of parsed.error.issues)
        setError(issue.path[0] as keyof Fields, { message: issue.message });
      return;
    }
    try {
      await api("contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(parsed.data),
      });
      setSuccess(true);
    } catch (error) {
      setFailure(
        error instanceof Error ? error.message : "Please use the email link.",
      );
    }
  });
  return (
    <main id="main" className="page">
      <header className="article-header">
        <p className="eyebrow">CONTACT / START A CONVERSATION</p>
        <h1>
          Good work starts
          <br />
          <span>with a conversation.</span>
        </h1>
        <p className="article-deck">
          A role, a project, or a technical question — I’d like to hear about
          it.
        </p>
      </header>
      <div className="contact-layout">
        <aside>
          <span className="eyebrow">
            <span className="status-dot" /> OPEN TO OPPORTUNITIES
          </span>
          <h2>
            Let’s build something
            <br />
            worth getting right.
          </h2>
          <p>
            Software engineering · Backend · Applied AI
            <br />
            Internships & 2027 graduate roles
          </p>
          <a
            className="contact-email"
            href={`mailto:${portfolio.profile.email}`}
          >
            {portfolio.profile.email}
            <ArrowUpRight size={17} />
          </a>
          <div className="article-links">
            <a href={portfolio.profile.github}>
              GitHub <ArrowUpRight size={14} />
            </a>
            <a href={portfolio.profile.linkedin}>
              LinkedIn <ArrowUpRight size={14} />
            </a>
          </div>
        </aside>
        {success ? (
          <motion.div
            initial={reduced ? false : { opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            className="success-panel"
            role="status"
          >
            <CheckCircle size={32} />
            <h2>Your message is saved.</h2>
            <p>
              Email notifications are not configured. For a time-sensitive
              conversation, please email me directly.
            </p>
            <a className="button" href={`mailto:${portfolio.profile.email}`}>
              Continue by email <ArrowUpRight size={16} />
            </a>
          </motion.div>
        ) : (
          <form
            onSubmit={submit}
            method="post"
            action="/api/v1/contact"
            noValidate
          >
            <noscript>
              Please use the direct email link when JavaScript is disabled.
            </noscript>
            <div className="form-grid">
              {(
                ["name", "email", "organization", "subject", "message"] as const
              ).map((field) => (
                <div
                  className={field === "message" ? "field wide" : "field"}
                  key={field}
                >
                  <label htmlFor={field}>
                    {field[0].toUpperCase() + field.slice(1)}{" "}
                    {field === "organization" ? (
                      <span>(optional)</span>
                    ) : (
                      <span aria-hidden="true">*</span>
                    )}
                  </label>
                  {field === "message" ? (
                    <textarea
                      id={field}
                      rows={6}
                      maxLength={5000}
                      aria-invalid={!!errors[field]}
                      aria-describedby={
                        errors[field] ? `${field}-error` : undefined
                      }
                      {...register(field)}
                    />
                  ) : (
                    <input
                      id={field}
                      type={field === "email" ? "email" : "text"}
                      autoComplete={
                        field === "name"
                          ? "name"
                          : field === "email"
                            ? "email"
                            : field === "organization"
                              ? "organization"
                              : "off"
                      }
                      maxLength={
                        field === "email"
                          ? 254
                          : field === "name"
                            ? 100
                            : field === "organization"
                              ? 150
                              : 160
                      }
                      aria-invalid={!!errors[field]}
                      aria-describedby={
                        errors[field] ? `${field}-error` : undefined
                      }
                      {...register(field)}
                    />
                  )}{" "}
                  {errors[field] && (
                    <span
                      role="alert"
                      id={`${field}-error`}
                      className="field-error"
                    >
                      {errors[field]?.message}
                    </span>
                  )}
                </div>
              ))}
            </div>
            <div className="honeypot" aria-hidden="true">
              <label htmlFor="website">Website</label>
              <input
                id="website"
                tabIndex={-1}
                autoComplete="off"
                {...register("website")}
              />
            </div>
            {failure && (
              <p className="form-error" role="alert">
                {failure}
              </p>
            )}
            <button
              className="button primary"
              disabled={isSubmitting}
              type="submit"
            >
              {isSubmitting ? "Saving…" : "Send message"} <Send size={15} />
            </button>
            <p className="privacy">
              Your details are used only to respond to this message, stored for
              up to 90 days, and never used for tracking. Submitting saves your
              message; it does not confirm email delivery. You can also contact
              me directly by email.
            </p>
          </form>
        )}
      </div>
    </main>
  );
}
