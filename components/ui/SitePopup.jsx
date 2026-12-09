"use client";

import { useState, useEffect } from "react";
import EnquiryFormModal from "@/components/ui/EnquiryFormModal";

const POPUP_DELAY_MS = 4000;
export default function SitePopup() {
    const [showModal, setShowModal] = useState(false);

    useEffect(() => {
        if (typeof window === "undefined") return;

        const timer = setTimeout(() => {
            setShowModal(true);
        }, POPUP_DELAY_MS);

        return () => clearTimeout(timer);
    }, []);

    return (
        <EnquiryFormModal
            isOpen={showModal}
            onClose={() => setShowModal(false)}
            mode="contact"
        />
    );
}
