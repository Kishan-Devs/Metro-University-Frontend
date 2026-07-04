"use client";

import { Mail, Phone, MapPin, Send, Clock3 } from "lucide-react";
import {
  FaFacebookF,
  FaInstagram,
  FaLinkedinIn,
  FaXTwitter,
} from "react-icons/fa6";

export default function Contact() {
  return (
    <section id="contact" className="relative overflow-hidden bg-white py-24">
      {/* Background */}
      <div className="absolute inset-0 bg-white" />

      <div className="absolute -left-32 top-0 h-[500px] w-[500px] rounded-full bg-green-100/60 blur-[120px]" />

      <div className="absolute right-0 bottom-0 h-[500px] w-[500px] rounded-full bg-emerald-100/60 blur-[120px]" />

      <div className="absolute inset-0 bg-[linear-gradient(rgba(15,23,42,.035)_1px,transparent_1px),linear-gradient(90deg,rgba(15,23,42,.035)_1px,transparent_1px)] bg-[size:42px_42px]" />

      <div className="relative z-10 max-w-7xl mx-auto px-6">
        {/* Heading */}

        <div className="text-center max-w-3xl mx-auto mb-16">
          <span className="inline-flex rounded-full border border-green-200 bg-green-50 px-5 py-2 text-sm font-semibold text-green-600">
            📞 Contact Us
          </span>

          <h2 className="mt-6 text-4xl md:text-5xl font-black text-slate-900">
            We&apos;d Love to Hear From You
          </h2>

          <p className="mt-5 text-lg leading-8 text-slate-600">
            Whether you have questions about courses, partnerships, admissions,
            or technical support, our team is here to help.
          </p>
        </div>

        <div className="grid lg:grid-cols-2 gap-12">
          {/* Left */}

          <div className="space-y-6">
            <h3 className="text-3xl font-bold text-slate-900">Get in Touch</h3>
            <div className="grid sm:grid-cols-2 gap-6">
              <div className="rounded-3xl bg-white border border-slate-200 p-6 shadow-lg">
                <div className="flex items-center gap-4">
                  <div className="rounded-2xl bg-green-50 p-4 text-green-600">
                    <Mail />
                  </div>

                  <div>
                    <p className="text-sm text-slate-500">Email</p>

                    <h3 className="font-semibold text-slate-900">
                      support@edcu.in
                    </h3>
                  </div>
                </div>
              </div>

              <div className="rounded-3xl bg-white border border-slate-200 p-6 shadow-lg">
                <div className="flex items-center gap-4">
                  <div className="rounded-2xl bg-green-50 p-4 text-green-600">
                    <Phone />
                  </div>

                  <div>
                    <p className="text-sm text-slate-500">Phone</p>

                    <h3 className="font-semibold text-slate-900">
                      +91 98765 43210
                    </h3>
                  </div>
                </div>
              </div>

              <div className="rounded-3xl bg-white border border-slate-200 p-6 shadow-lg">
                <div className="flex items-center gap-4">
                  <div className="rounded-2xl bg-green-50 p-4 text-green-600">
                    <MapPin />
                  </div>

                  <div>
                    <p className="text-sm text-slate-500">Office</p>

                    <h3 className="font-semibold text-slate-900">
                      Bhubaneswar, Odisha, India
                    </h3>
                  </div>
                </div>
              </div>

              <div className="rounded-3xl bg-white border border-slate-200 p-6 shadow-lg">
                <div className="flex items-center gap-4">
                  <div className="rounded-2xl bg-green-50 p-4 text-green-600">
                    <Clock3 />
                  </div>

                  <div>
                    <p className="text-sm text-slate-500">Working Hours</p>

                    <h3 className="font-semibold text-slate-900">
                      Mon – Sat • 9:00 AM – 6:00 PM
                    </h3>
                  </div>
                </div>
              </div>
            </div>

            <div className="mt-8">
              <h4 className="text-xl font-semibold text-slate-900 mb-4">
                Follow Us
              </h4>
              <div className="flex gap-4">
                {[
                  {
                    Icon: FaFacebookF,
                    color: "bg-blue-600",
                    hover: "hover:bg-blue-700",
                  },
                  {
                    Icon: FaInstagram,
                    color: "bg-pink-500",
                    hover: "hover:bg-pink-600",
                  },
                  {
                    Icon: FaLinkedinIn,
                    color: "bg-sky-700",
                    hover: "hover:bg-sky-800",
                  },
                  {
                    Icon: FaXTwitter,
                    color: "bg-gray-800",
                    hover: "hover:bg-gray-900",
                  },
                ].map(({ Icon, color, hover }, index) => (
                  <button
                    key={index}
                    className={`rounded-full text-white p-4 shadow-lg transition hover:-translate-y-1 ${color} ${hover}`}
                  >
                    <Icon size={20} />
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Right */}

          <div className="rounded-[40px] border border-slate-200 bg-gradient-to-br from-green-50 via-white to-emerald-50 p-8 shadow-2xl">
            <h3 className="text-2xl font-bold text-slate-900">
              Send us a Message
            </h3>

            <form className="mt-8 space-y-5">
              <div className="relative">
                <input
                  type="text"
                  id="name"
                  placeholder=" "
                  className="peer w-full rounded-2xl border border-slate-200 bg-white px-5 py-4 text-slate-900 placeholder:text-slate-400 outline-none focus:border-green-500"
                />
                <label
                  htmlFor="name"
                  className="absolute left-5 top-4 text-slate-400 transition-all peer-placeholder-shown:top-4 peer-placeholder-shown:text-base peer-focus:-top-2.5 peer-focus:text-sm peer-focus:text-green-600 peer-placeholder-shown:text-slate-400 pointer-events-none bg-white px-1"
                >
                  Full Name
                </label>
              </div>

              <div className="relative">
                <input
                  type="email"
                  id="email"
                  placeholder=" "
                  className="peer w-full rounded-2xl border border-slate-200 bg-white px-5 py-4 text-slate-900 placeholder:text-slate-400 outline-none focus:border-green-500"
                />
                <label
                  htmlFor="email"
                  className="absolute left-5 top-4 text-slate-400 transition-all peer-placeholder-shown:top-4 peer-placeholder-shown:text-base peer-focus:-top-2.5 peer-focus:text-sm peer-focus:text-green-600 peer-placeholder-shown:text-slate-400 pointer-events-none bg-white px-1"
                >
                  Email Address
                </label>
              </div>

              <div className="relative">
                <input
                  type="text"
                  id="subject"
                  placeholder=" "
                  className="peer w-full rounded-2xl border border-slate-200 bg-white px-5 py-4 text-slate-900 placeholder:text-slate-400 outline-none focus:border-green-500"
                />
                <label
                  htmlFor="subject"
                  className="absolute left-5 top-4 text-slate-400 transition-all peer-placeholder-shown:top-4 peer-placeholder-shown:text-base peer-focus:-top-2.5 peer-focus:text-sm peer-focus:text-green-600 peer-placeholder-shown:text-slate-400 pointer-events-none bg-white px-1"
                >
                  Subject
                </label>
              </div>

              <div className="relative">
                <textarea
                  rows={5}
                  id="message"
                  placeholder=" "
                  className="peer w-full rounded-2xl border border-slate-200 bg-white px-5 py-4 text-slate-900 placeholder:text-slate-400 outline-none focus:border-green-500"
                />
                <label
                  htmlFor="message"
                  className="absolute left-5 top-4 text-slate-400 transition-all peer-placeholder-shown:top-4 peer-placeholder-shown:text-base peer-focus:-top-2.5 peer-focus:text-sm peer-focus:text-green-600 peer-placeholder-shown:text-slate-400 pointer-events-none bg-white px-1"
                >
                  Your Message...
                </label>
              </div>

              <button className="flex w-full items-center justify-center gap-3 rounded-full bg-green-600 py-4 font-semibold text-white transition hover:bg-green-700 active:scale-95">
                Send Message
                <Send size={18} />
              </button>
            </form>
          </div>
        </div>
      </div>
    </section>
  );
}
