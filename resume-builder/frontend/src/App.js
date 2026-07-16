import React from "react";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import Home from "./pages/Home";
import ResumeForm from "./pages/ResumeForm";
import ResumePreview from "./pages/ResumePreview";

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/create" element={<ResumeForm />} />
        <Route path="/edit/:id" element={<ResumeForm />} />
        <Route path="/preview/:id" element={<ResumePreview />} />
      </Routes>
    </BrowserRouter>
  );
}
