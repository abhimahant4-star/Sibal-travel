"use client";
import { Printer } from "lucide-react";
export const PrintButton = () => <button type="button" onClick={() => print()} className="btn btn-outline no-print"><Printer className="size-4" aria-hidden />Print</button>;
