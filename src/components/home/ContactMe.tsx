"use client";

import {
  FaGithub,
  FaLinkedin,
  FaPhoneAlt,
  FaWhatsapp,
  FaWhatsappSquare,
  FaEnvelope,
} from "react-icons/fa";
import { FaSquareXTwitter } from "react-icons/fa6";
import { ArrowLeft, CheckCircle2, X } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import SectionHeading from "../shared/SectionHeading";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";
import {
  QUOTE_NEEDS,
  QUOTE_SIZES,
  QuoteNeed,
  QuoteSize,
  normalizePhone,
  quoteSchema,
} from "@/lib/quote";
import { FormEvent, useEffect, useRef, useState } from "react";

const ERROR_TOAST_MESSAGE =
  "Sorry, there was an error sending your message. Please try again.";

const ContactMe = () => {
  const [step, setStep] = useState<1 | 2 | 3 | "done">(1);
  const [direction, setDirection] = useState<1 | -1>(1);
  const [need, setNeed] = useState<QuoteNeed | null>(null);
  const [size, setSize] = useState<QuoteSize | null>(null);
  const [phone, setPhone] = useState("");
  const [submittedPhone, setSubmittedPhone] = useState("");
  const [phoneError, setPhoneError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showErrorToast, setShowErrorToast] = useState(false);

  const advanceTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const toastTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (advanceTimerRef.current) clearTimeout(advanceTimerRef.current);
      if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    };
  }, []);

  const clearAdvanceTimer = () => {
    if (advanceTimerRef.current) {
      clearTimeout(advanceTimerRef.current);
      advanceTimerRef.current = null;
    }
  };

  const triggerErrorToast = () => {
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    setShowErrorToast(true);
    toastTimerRef.current = setTimeout(() => {
      setShowErrorToast(false);
    }, 5000);
  };

  const handleSelectNeed = (selected: QuoteNeed) => {
    clearAdvanceTimer();
    setNeed(selected);
    setDirection(1);
    advanceTimerRef.current = setTimeout(() => {
      setStep(2);
    }, 250);
  };

  const handleSelectSize = (selected: QuoteSize) => {
    clearAdvanceTimer();
    setSize(selected);
    setDirection(1);
    advanceTimerRef.current = setTimeout(() => {
      setStep(3);
    }, 250);
  };

  const handleBack = () => {
    clearAdvanceTimer();
    setDirection(-1);
    setPhoneError(null);
    if (step === 2) setStep(1);
    if (step === 3) setStep(2);
  };

  const handleQuoteSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setPhoneError(null);

    const parsed = quoteSchema.safeParse({ need, size, phone });
    if (!parsed.success) {
      setPhoneError(parsed.error.issues[0]?.message ?? "Invalid input");
      return;
    }

    setIsSubmitting(true);
    setShowErrorToast(false);

    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(parsed.data),
      });

      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error ?? "Unknown error");
      }

      setSubmittedPhone(parsed.data.phone);
      setDirection(1);
      setStep("done");
    } catch (error) {
      console.error(error);
      triggerErrorToast();
    } finally {
      setIsSubmitting(false);
    }
  };

  const currentStepNumber = step === "done" ? 3 : step;
  const progressPercent = (currentStepNumber / 3) * 100;
  const prefilledWhatsAppUrl = `https://wa.me/8801580320721?text=${encodeURIComponent(
    `Hi Jobayer, I just requested a quote:\n• Need: ${need ?? ""}\n• Size: ${size ?? ""}\n• WhatsApp: +${submittedPhone || normalizePhone(phone)}`
  )}`;

  return (
    <div className="w-full">
      <SectionHeading title="CONTACT" />

      {/* Main content */}
      <div className="flex flex-col  lg:flex-row w-full lg:justify-between  ">
        {/* Left Section - Contact Form */}
        <div className="w-full lg:w-1/2 flex">
          <div className="w-full h-full flex flex-col justify-center bg-cardBg/60 backdrop-blur-none p-8 border border-mutedGrey/50 shadow-2xl rounded-t-2xl lg:rounded-l-2xl lg:rounded-r-none">
            
            {/* 3-Step Quote Wizard */}
            <div className="mx-auto w-full max-w-md min-h-67 flex flex-col justify-between">
              {step !== "done" ? (
                <>
                  {/* Step Header & Progress */}
                  <div className="mb-5">
                    <div className="flex items-center justify-between text-xs font-semibold tracking-wider text-lightGrey/70 mb-2">
                      <span>STEP {step} OF 3</span>
                      {step > 1 && (
                        <button
                          type="button"
                          onClick={handleBack}
                          disabled={isSubmitting}
                          className="inline-flex items-center gap-1 text-lightGrey/70 hover:text-classicGold transition-colors cursor-pointer disabled:opacity-50"
                        >
                          <ArrowLeft className="w-3.5 h-3.5" />
                          Back
                        </button>
                      )}
                    </div>
                    <div className="w-full h-1.5 bg-mutedGrey rounded-full overflow-hidden">
                      <div
                        className="h-full bg-classicGold rounded-full transition-all duration-300"
                        style={{ width: `${progressPercent}%` }}
                      />
                    </div>
                  </div>

                  {/* Animated Step Body */}
                  <AnimatePresence mode="wait" initial={false}>
                    {step === 1 && (
                      <motion.div
                        key="step-1"
                        initial={{ opacity: 0, x: direction * 20 }}
                        animate={{ opacity: 1, x: 0 }}
                        exit={{ opacity: 0, x: direction * -20 }}
                        transition={{ duration: 0.2 }}
                        className="flex-1 flex flex-col justify-center"
                      >
                        <h4 className="text-xl sm:text-2xl font-bold text-offWhite mb-5">
                          What do you need?
                        </h4>
                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                          {QUOTE_NEEDS.map((option) => {
                            const selected = need === option;
                            return (
                              <button
                                key={option}
                                type="button"
                                onClick={() => handleSelectNeed(option)}
                                className={cn(
                                  "px-4 py-3 rounded-lg border text-sm font-semibold transition-all duration-200 cursor-pointer",
                                  selected
                                    ? "bg-classicGold text-richBlack border-classicGold shadow-md shadow-classicGold/20"
                                    : "bg-mutedGrey/50 text-offWhite border-mutedGrey hover:border-classicGold/60"
                                )}
                              >
                                {option}
                              </button>
                            );
                          })}
                        </div>
                      </motion.div>
                    )}

                    {step === 2 && (
                      <motion.div
                        key="step-2"
                        initial={{ opacity: 0, x: direction * 20 }}
                        animate={{ opacity: 1, x: 0 }}
                        exit={{ opacity: 0, x: direction * -20 }}
                        transition={{ duration: 0.2 }}
                        className="flex-1 flex flex-col justify-center"
                      >
                        <h4 className="text-xl sm:text-2xl font-bold text-offWhite mb-5">
                          How big is the project?
                        </h4>
                        <div className="grid grid-cols-3 gap-3">
                          {QUOTE_SIZES.map((option) => {
                            const selected = size === option;
                            return (
                              <button
                                key={option}
                                type="button"
                                onClick={() => handleSelectSize(option)}
                                className={cn(
                                  "px-4 py-3 rounded-lg border text-sm font-semibold transition-all duration-200 cursor-pointer",
                                  selected
                                    ? "bg-classicGold text-richBlack border-classicGold shadow-md shadow-classicGold/20"
                                    : "bg-mutedGrey/50 text-offWhite border-mutedGrey hover:border-classicGold/60"
                                )}
                              >
                                {option}
                              </button>
                            );
                          })}
                        </div>
                      </motion.div>
                    )}

                    {step === 3 && (
                      <motion.form
                        key="step-3"
                        onSubmit={handleQuoteSubmit}
                        initial={{ opacity: 0, x: direction * 20 }}
                        animate={{ opacity: 1, x: 0 }}
                        exit={{ opacity: 0, x: direction * -20 }}
                        transition={{ duration: 0.2 }}
                        className="flex-1 flex flex-col justify-center space-y-4"
                      >
                        <h4 className="text-xl sm:text-2xl font-bold text-offWhite">
                          What&apos;s your WhatsApp number?
                        </h4>
                        <div>
                          <Input
                            type="tel"
                            placeholder="01XXXXXXXXX"
                            value={phone}
                            onChange={(e) => {
                              setPhone(e.target.value);
                              if (phoneError) setPhoneError(null);
                            }}
                            disabled={isSubmitting}
                            autoFocus
                            className="bg-mutedGrey/50 border-none rounded-lg text-offWhite h-11 px-4 transition-all duration-300 focus-visible:ring-2 focus-visible:ring-classicGold/40"
                          />
                          {phoneError && (
                            <p className="text-red-400 text-xs mt-1.5">
                              {phoneError}
                            </p>
                          )}
                        </div>
                        <Button
                          type="submit"
                          disabled={isSubmitting}
                          className="w-full hover:cursor-pointer bg-linear-to-r from-classicGold to-yellow-600 hover:from-yellow-600 hover:to-classicGold text-richBlack px-6 py-3 h-11 rounded-lg font-semibold text-base transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed shadow-lg hover:shadow-classicGold/20"
                        >
                          {isSubmitting ? (
                            <span className="flex items-center justify-center">
                              <span className="animate-spin rounded-full h-4 w-4 border-b-2 border-richBlack mr-2.5" />
                              Sending...
                            </span>
                          ) : (
                            "Get My Free Quote"
                          )}
                        </Button>
                      </motion.form>
                    )}
                  </AnimatePresence>
                </>
              ) : (
                <motion.div
                  key="step-done"
                  initial={{ opacity: 0, scale: 0.96 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ duration: 0.25 }}
                  className="flex-1 flex flex-col items-center justify-center text-center py-4 space-y-5"
                >
                  <CheckCircle2 className="w-12 h-12 text-[#25D366]" />
                  <h4 className="text-xl sm:text-2xl font-bold text-offWhite">
                    Done! Quote on its way.
                  </h4>
                  <a
                    href={prefilledWhatsAppUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center justify-center gap-2.5 w-full py-3 px-5 rounded-lg bg-[#25D366] hover:bg-[#1ebe5d] text-white font-semibold text-base transition-all duration-300 hover:scale-[1.02] shadow-lg hover:shadow-[#25D366]/30"
                  >
                    <FaWhatsapp className="text-xl" />
                    Message on WhatsApp
                  </a>
                </motion.div>
              )}
            </div>
          </div>
        </div>

        {/* Right Section - Contact Info */}
        <div className="w-full   lg:w-1/2 ">
          <div className="bg-cardBg h-full  p-8 border border-mutedGrey/30 lg:rounded-r-2xl lg:rounded-l-none rounded-b-2xl">


            <h3 className="text-2xl font-bold text-offWhite mb-8 text-center">
              Let&apos;s Connect
            </h3>

            <div className="space-y-8">
              {/* Email */}
              <div className="group">
                <div className="flex items-center text-lightGrey mb-2">
                  <FaEnvelope className="text-classicGold mr-3 text-xl" />
                  <span className="font-medium">Email</span>
                </div>
                <a
                  href="mailto:jobayerahm7@gmail.com"
                  className="text-offWhite text-lg duration-300 ml-8 block group-hover:translate-x-2 transform transition-transform"
                >
                  jobayerahm7@gmail.com
                </a>
              </div>

              {/* Phone */}
              <div className="group">
                <div className="flex items-center text-lightGrey mb-2">
                  <FaPhoneAlt className="text-classicGold mr-3 text-xl" />
                  <span className="font-medium">Phone & WhatsApp</span>
                </div>
                <a
                  href="https://wa.me/8801580320721?text=I%20was%20curious%20about"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-offWhite text-lg  duration-300 ml-8 block group-hover:translate-x-2 transform transition-transform"
                >
                  +8801580320721
                </a>
              </div>

              {/* Social Links */}
              <div className="pt-6 border-t border-mutedGrey/50">
                <div className="text-lightGrey mb-4 text-center">
                  <span className="font-medium">Reach me on</span>
                </div>
                <div className="flex justify-center gap-6">
                  <a
                    className="text-lightGrey/70 hover:text-offWhite hover:scale-110 transition-all duration-300 p-3 bg-mutedGrey/50 rounded-full hover:bg-classicGold/20 hover:shadow-lg hover:shadow-classicGold/10"
                    href="https://github.com/jobayer-ahmed7"
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label="GitHub Profile"
                  >
                    <FaGithub className="text-2xl" />
                  </a>
                  <a
                    className="text-lightGrey/70 hover:text-offWhite hover:scale-110 transition-all duration-300 p-3 bg-mutedGrey/50 rounded-full hover:bg-classicGold/20 hover:shadow-lg hover:shadow-classicGold/10"
                    href="https://www.linkedin.com/in/jobayerahmmed7/"
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label="LinkedIn Profile"
                  >
                    <FaLinkedin className="text-2xl" />
                  </a>
                  <a
                    className="text-lightGrey/70 hover:text-offWhite hover:scale-110 transition-all duration-300 p-3 bg-mutedGrey/50 rounded-full hover:bg-classicGold/20 hover:shadow-lg hover:shadow-classicGold/10"
                    href="https://x.com/jobayer_ahmed07"
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label="Twitter Profile"
                  >
                    <FaSquareXTwitter className="text-2xl" />
                  </a>
                  <a
                    className="text-lightGrey/70 hover:text-offWhite hover:scale-110 transition-all duration-300 p-3 bg-mutedGrey/50 rounded-full hover:bg-classicGold/20 hover:shadow-lg hover:shadow-classicGold/10"
                    href="https://wa.me/8801580320721"
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label="WhatsApp Contact"
                  >
                    <FaWhatsappSquare className="text-2xl" />
                  </a>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
      {/* Top-Right Error Toast */}
      <AnimatePresence>
        {showErrorToast && (
          <motion.div
            role="alert"
            initial={{ opacity: 0, y: -12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            transition={{ duration: 0.2 }}
            className="fixed top-6 right-6 z-50 max-w-sm flex items-start gap-3 p-4 rounded-lg bg-cardBg border border-red-500 text-red-400 shadow-2xl"
          >
            <span className="text-sm">{ERROR_TOAST_MESSAGE}</span>
            <button
              type="button"
              onClick={() => setShowErrorToast(false)}
              aria-label="Dismiss error"
              className="text-red-400/70 hover:text-red-300 cursor-pointer shrink-0"
            >
              <X className="w-4 h-4" />
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default ContactMe;
