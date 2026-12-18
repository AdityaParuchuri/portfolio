import type { Metadata } from "next";
import Image from "next/image";
import { Download } from "lucide-react";
import Navigation from "@/components/Navigation";

export const metadata: Metadata = {
  title: "Resume - Aditya Paruchuri",
  description: "Resume of Aditya Paruchuri, Software Engineer.",
};

const RESUME_PDF = "/aditya-paruchuri-resume.pdf";

export default function ResumePage() {
  return (
    <main className="relative min-h-screen">
      <Navigation />
      <section className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 pt-28 pb-16">
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4 mb-8">
          <h1 className="text-4xl md:text-5xl font-bold">
            <span className="gradient-text">Resume</span>
          </h1>
          <a
            href={RESUME_PDF}
            download="Aditya-Paruchuri-Resume.pdf"
            className="btn-primary inline-flex items-center gap-2"
          >
            <Download className="w-5 h-5" aria-hidden />
            Download PDF
          </a>
        </div>

        {/* The sheet stays white in both themes, like a real page. */}
        <a
          href={RESUME_PDF}
          target="_blank"
          rel="noopener noreferrer"
          aria-label="Open the resume PDF in a new tab"
          className="block rounded-lg overflow-hidden bg-white shadow-2xl ring-1 ring-fg/10"
        >
          <Image
            src="/images/resume.png"
            alt="Resume of Sai Aditya Paruchuri: Software Engineer with 4+ years of experience in distributed, event-driven backend systems. Experience at Plaid and Publicis Sapient, selected projects, technical skills, and an M.S. in Information Technology from Arizona State University."
            width={2200}
            height={3113}
            sizes="(min-width: 896px) 832px, 100vw"
            priority
            className="w-full h-auto"
          />
        </a>
      </section>
    </main>
  );
}
