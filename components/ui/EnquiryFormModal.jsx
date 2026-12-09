"use client";

import { motion, AnimatePresence } from "framer-motion";
import { useState } from "react";
import { submitAdmissionForm } from "@/lib/admissionSubmit";

const gradeOptions = [
  "PreKG",
  "LKG",
  "UKG",
  ...Array.from({ length: 9 }, (_, index) => `Grade ${index + 1}`),
];

/* ──────────────────────────────────────────
   API CONFIG (admissions endpoint)
────────────────────────────────────────── */
/* ──────────────────────────────────────────
   ANIMATION VARIANTS
────────────────────────────────────────── */
const backdropVariants = {
  hidden: { opacity: 0 },
  visible: { opacity: 1 },
};

const modalVariants = {
  hidden: { opacity: 0, scale: 0.88, y: 50 },
  visible: {
    opacity: 1,
    scale: 1,
    y: 0,
    transition: { type: "spring", stiffness: 280, damping: 24 },
  },
  exit: { opacity: 0, scale: 0.92, y: 30, transition: { duration: 0.22 } },
};

/* ──────────────────────────────────────────
   MODE: "prospectus" | "contact"
   - prospectus → downloads PDF after submit
   - contact   → just sends the message
────────────────────────────────────────── */
export default function EnquiryFormModal({
  isOpen,
  onClose,
  mode = "contact", // "prospectus" | "contact"
}) {
  const isProspectus = mode === "prospectus";

  const [form, setForm] = useState({
    name: "",
    email: "",
    phone: "",
    admissionLookingFor: "",
    currentResidentialArea: "",
    message: "",
  });
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [errors, setErrors] = useState({});
  const [gradeMenuOpen, setGradeMenuOpen] = useState(false);

  const handleClose = () => {
    setGradeMenuOpen(false);
    onClose();
  };

  /* ── VALIDATION ── */
  const validate = () => {
    const e = {};
    if (!form.name.trim()) e.name = "Name is required";
    if (!form.email.trim()) e.email = "Email is required";
    else if (!/\S+@\S+\.\S+/.test(form.email)) e.email = "Enter a valid email";
    if (!form.phone.trim()) e.phone = "Phone is required";
    else if (!/^[0-9]{10}$/.test(form.phone.replace(/\s/g, "")))
      e.phone = "Enter a valid 10-digit number";
    if (!form.admissionLookingFor)
      e.admissionLookingFor = "Please select a grade";
    if (!form.currentResidentialArea.trim())
      e.currentResidentialArea = "Current residential area is required";
    if (!isProspectus && !form.message.trim())
      e.message = "Message is required";
    return e;
  };

  /* ── SUBMIT ── */
  const handleSubmit = async (e) => {
    e.preventDefault();
    const errs = validate();
    if (Object.keys(errs).length > 0) {
      setErrors(errs);
      return;
    }
    setErrors({});
    setSubmitting(true);

    try {
      const payload = {
        name: form.name,
        email: form.email,
        phone: form.phone,
        admission_looking_for: form.admissionLookingFor,
        current_residential_area: form.currentResidentialArea,
        message: isProspectus ? "Prospectus" : form.message,
      };

      await submitAdmissionForm(payload);

      /* If prospectus → trigger download */
      if (isProspectus) {
        const link = document.createElement("a");
        link.href = "/files/Prospectus.pdf";
        link.download = "Elite-Global-School-Prospectus.pdf";
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
      }

      setSubmitted(true);
      setTimeout(() => {
        setSubmitted(false);
        setForm({
          name: "",
          email: "",
          phone: "",
          admissionLookingFor: "",
          currentResidentialArea: "",
          message: "",
        });
        handleClose();
      }, 3000);
    } catch (err) {
      console.error("Submit error:", err);
      setErrors({ submit: "Something went wrong. Please try again later." });
    } finally {
      setSubmitting(false);
    }
  };

  const handleChange = (field) => (e) => {
    setForm((prev) => ({ ...prev, [field]: e.target.value }));
    if (errors[field]) setErrors((prev) => ({ ...prev, [field]: "" }));
  };

  const handleGradeSelect = (grade) => {
    setForm((prev) => ({ ...prev, admissionLookingFor: grade }));
    setErrors((prev) => ({ ...prev, admissionLookingFor: "" }));
    setGradeMenuOpen(false);
  };

  /* ── INPUT STYLE ── */
  const inputClass = (field) =>
    `w-full h-11 px-3.5 border rounded-md font-secondary text-sm text-gray-700 placeholder-gray-400 outline-none transition-all duration-200 focus:border-brand-secondary focus:ring-2 focus:ring-brand-secondary/10 ${
      errors[field]
        ? "border-red-500 bg-red-50/50"
        : "border-gray-200 bg-white hover:border-gray-300"
    }`;

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          className="fixed inset-0 z-[9999] flex items-center justify-center p-3 sm:p-5"
          variants={backdropVariants}
          initial="hidden"
          animate="visible"
          exit="hidden"
        >
          {/* BACKDROP */}
          <div
            className="absolute inset-0 bg-brand-accent/70 backdrop-blur-sm"
            onClick={handleClose}
          />

          {/* MODAL */}
          <motion.div
            variants={modalVariants}
            initial="hidden"
            animate="visible"
            exit="exit"
            className="relative w-full max-w-[480px] max-h-[calc(100dvh-1.5rem)] overflow-y-auto rounded-lg shadow-2xl"
          >
            {/* TOP BAR — brand gradient */}
            <div className="h-1.5 bg-gradient-to-r from-brand-primary via-brand-secondary to-brand-primary" />

            <div className="bg-white px-4 pb-5 pt-5 sm:px-6 sm:pb-6">
              {/* CLOSE */}
              <button
                onClick={handleClose}
                className="absolute right-4 top-4 flex h-8 w-8 cursor-pointer items-center justify-center rounded-md bg-gray-100 text-gray-500 transition-colors duration-200 hover:bg-brand-primary hover:text-white sm:right-5 sm:top-5"
                aria-label="Close"
              >
                <svg
                  className="w-3.5 h-3.5"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                  strokeWidth={2.5}
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M6 18L18 6M6 6l12 12"
                  />
                </svg>
              </button>

              {!submitted ? (
                <>
                  {/* HEADER */}
                  <div className="mb-4 pr-10">
                    <h3 className="text-xl font-bold text-brand-accent font-primary leading-tight sm:text-2xl">
                      {isProspectus ? (
                        <>
                          Download{" "}
                          <span className="text-brand-primary">Prospectus</span>
                        </>
                      ) : (
                        <>
                          Admissions Open{" "}
                          <span className="text-brand-secondary">
                            2027-2028
                          </span>
                        </>
                      )}
                    </h3>
                    <p className="mt-1 text-xs text-gray-500 sm:text-sm">
                      {isProspectus
                        ? "Fill in your details to get our school prospectus"
                        : "We'd love to hear from you. Send us a message!"}
                    </p>
                  </div>

                  {/* FORM */}
                  <form
                    onSubmit={handleSubmit}
                    className="grid grid-cols-1 gap-3"
                  >
                    {/* NAME */}
                    <div>
                      <input
                        type="text"
                        placeholder="Name *"
                        value={form.name}
                        onChange={handleChange("name")}
                        className={inputClass("name")}
                      />
                      {errors.name && (
                        <p className="mt-1 text-xs text-red-500">
                          {errors.name}
                        </p>
                      )}
                    </div>

                    {/* EMAIL */}
                    <div>
                      <input
                        type="email"
                        placeholder="Email *"
                        value={form.email}
                        onChange={handleChange("email")}
                        className={inputClass("email")}
                      />
                      {errors.email && (
                        <p className="mt-1 text-xs text-red-500">
                          {errors.email}
                        </p>
                      )}
                    </div>

                    {/* PHONE */}
                    <div>
                      <input
                        type="tel"
                        placeholder="Phone number *"
                        value={form.phone}
                        onChange={handleChange("phone")}
                        className={inputClass("phone")}
                      />
                      {errors.phone && (
                        <p className="mt-1 text-xs text-red-500">
                          {errors.phone}
                        </p>
                      )}
                    </div>

                    {/* ADMISSION LOOKING FOR */}
                    <div>
                      <div className="relative">
                        <button
                          type="button"
                          aria-haspopup="listbox"
                          aria-expanded={gradeMenuOpen}
                          onClick={() => setGradeMenuOpen((open) => !open)}
                          className={`${inputClass("admissionLookingFor")} flex cursor-pointer items-center justify-between bg-white text-left ${
                            gradeMenuOpen
                              ? "border-brand-secondary ring-2 ring-brand-secondary/10"
                              : ""
                          }`}
                        >
                          <span
                            className={
                              form.admissionLookingFor
                                ? "text-gray-700"
                                : "text-gray-400"
                            }
                          >
                            {form.admissionLookingFor ||
                              "Admission looking for *"}
                          </span>
                          <svg
                            aria-hidden="true"
                            viewBox="0 0 20 20"
                            fill="currentColor"
                            className={`h-4 w-4 shrink-0 text-brand-secondary transition-transform duration-200 ${
                              gradeMenuOpen ? "rotate-180" : ""
                            }`}
                          >
                            <path
                              fillRule="evenodd"
                              d="M5.22 7.22a.75.75 0 011.06 0L10 10.94l3.72-3.72a.75.75 0 111.06 1.06l-4.25 4.25a.75.75 0 01-1.06 0L5.22 8.28a.75.75 0 010-1.06z"
                              clipRule="evenodd"
                            />
                          </svg>
                        </button>

                        {gradeMenuOpen && (
                          <div
                            role="listbox"
                            aria-label="Admission looking for"
                            className="admission-grade-scrollbar absolute left-0 right-0 top-[calc(100%+6px)] z-50 max-h-44 overflow-y-auto overscroll-contain rounded-md border border-gray-200 bg-white p-1.5 shadow-xl"
                          >
                            {gradeOptions.map((grade) => {
                              const selected =
                                form.admissionLookingFor === grade;

                              return (
                                <button
                                  key={grade}
                                  type="button"
                                  role="option"
                                  aria-selected={selected}
                                  onClick={() => handleGradeSelect(grade)}
                                  className={`flex min-h-10 w-full items-center rounded px-3 text-left text-sm transition-colors ${
                                    selected
                                      ? "bg-brand-primary text-white"
                                      : "text-gray-700 hover:bg-brand-secondary/10 hover:text-brand-primary"
                                  }`}
                                >
                                  {grade}
                                </button>
                              );
                            })}
                          </div>
                        )}
                      </div>
                      {errors.admissionLookingFor && (
                        <p className="mt-1 text-xs text-red-500">
                          {errors.admissionLookingFor}
                        </p>
                      )}
                    </div>

                    {/* CURRENT RESIDENTIAL AREA */}
                    <div>
                      <input
                        type="text"
                        placeholder="Current Residential Area *"
                        value={form.currentResidentialArea}
                        onChange={handleChange("currentResidentialArea")}
                        className={inputClass("currentResidentialArea")}
                      />
                      {errors.currentResidentialArea && (
                        <p className="mt-1 text-xs text-red-500">
                          {errors.currentResidentialArea}
                        </p>
                      )}
                    </div>

                    {/* MESSAGE (only shown for contact mode) */}
                    {!isProspectus && (
                      <div>
                        <textarea
                          placeholder="Your Message *"
                          value={form.message}
                          onChange={handleChange("message")}
                          rows={2}
                          className={`${inputClass("message")} h-auto min-h-20 resize-y py-3`}
                        />
                        {errors.message && (
                          <p className="mt-1 text-xs text-red-500">
                            {errors.message}
                          </p>
                        )}
                      </div>
                    )}

                    {/* SUBMIT */}
                    <motion.button
                      type="submit"
                      disabled={submitting}
                      whileHover={{ scale: submitting ? 1 : 1.02 }}
                      whileTap={{ scale: submitting ? 1 : 0.97 }}
                      className={`w-full rounded-md py-2.5 font-secondary text-sm font-semibold tracking-wide text-white transition-all duration-300 cursor-pointer ${
                        submitting
                          ? "bg-gray-400 cursor-not-allowed"
                          : "bg-brand-accent hover:bg-brand-primary shadow-lg shadow-brand-accent/20 hover:shadow-brand-primary/30"
                      }`}
                    >
                      {submitting
                        ? "Sending..."
                        : isProspectus
                          ? "Download Prospectus"
                          : "Send Message"}
                    </motion.button>
                    {errors.submit && (
                      <p className="text-center text-xs text-red-500">
                        {errors.submit}
                      </p>
                    )}
                  </form>

                  <p className="mt-3 text-center text-[11px] text-gray-400 sm:text-xs">
                    We respect your privacy. No spam, ever.
                  </p>
                </>
              ) : (
                /* ── SUCCESS STATE ── */
                <div className="text-center py-8">
                  <div className="mx-auto w-16 h-16 rounded-full bg-green-50 flex items-center justify-center mb-4">
                    <svg
                      className="w-8 h-8 text-green-500"
                      fill="none"
                      viewBox="0 0 24 24"
                      stroke="currentColor"
                      strokeWidth={2}
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        d="M5 13l4 4L19 7"
                      />
                    </svg>
                  </div>
                  <h3 className="text-xl font-bold text-brand-accent font-primary">
                    Thank You!
                  </h3>
                  <p className="mt-2 text-sm text-gray-500">
                    {isProspectus
                      ? "Your download has started. We'll be in touch soon!"
                      : "Your message has been sent successfully!"}
                  </p>
                </div>
              )}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
