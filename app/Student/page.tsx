"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";

export default function StudentPage() {
  const router = useRouter();

  useEffect(() => {
    const token = localStorage.getItem("token");
    const user = JSON.parse(localStorage.getItem("user") || "{}");

    if (!token || user.accountType !== "Student") {
      router.replace("/"); 
    }
  }, [router]);

  return (
    <div>
      Student Page
    </div>
  );
}