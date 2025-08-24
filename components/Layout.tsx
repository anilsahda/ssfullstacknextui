"use client";

import { ReactNode } from "react";
import Link from "next/link";
import { FaGoogle, FaFacebook, FaLinkedin } from "react-icons/fa";

export default function Layout({ children }: { children: ReactNode }) {
  return (
    <>
      <nav className="navbar navbar-expand-lg navbar-dark bg-primary shadow-sm sticky-top">
        <div className="container-fluid">
          <Link href="/" className="navbar-brand fw-bold fs-4">🌐 SS App</Link>
          <button className="navbar-toggler" data-bs-toggle="collapse" data-bs-target="#navbarNav"
            aria-controls="navbarNav" aria-expanded="false" aria-label="Toggle navigation">
                <span className="navbar-toggler-icon"></span></button>
          <div className="collapse navbar-collapse" id="navbarNav">
            <ul className="navbar-nav me-auto mb-2 mb-lg-0">
              {[
                { href: "/", label: "Home" },
                { href: "/language", label: "Language" },
                { href: "/country", label: "Country" },
                { href: "/state", label: "State" },
                { href: "/district", label: "District" },
                { href: "/customer", label: "Customer" }
              ].map((item) => (
                <li className="nav-item" key={item.href}>
                  <Link href={item.href} className="nav-link px-3 fw-semibold">{item.label}</Link>
                </li>
              ))}
            </ul>

            <div className="d-flex align-items-center gap-2">
              <Link href="/login" className="btn btn-light btn-sm rounded-pill px-3 fw-bold">Login</Link>
              <Link href="/register" className="btn btn-outline-light btn-sm rounded-pill px-3 fw-bold">Register</Link>
              <a href="#" className="btn btn-light btn-sm rounded-circle d-flex text-danger"><FaGoogle /></a>
              <a href="#" className="btn btn-light btn-sm rounded-circle d-flex text-primary"><FaFacebook /></a>
              <a href="#" className="btn btn-light btn-sm rounded-circle d-flex text-primary"><FaLinkedin /></a>
            </div>
          </div>
        </div>
      </nav>
      <main className="container mt-4">{children}</main>
    </>
  );
}