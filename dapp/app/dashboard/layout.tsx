"use client";

import React, { useEffect } from "react";
import { useProfile } from "@/stores/profileStore";

function layout({ children }: { children: React.ReactNode }) {
  return <div>{children}</div>;
}

export default layout;
