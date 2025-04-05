// components/frontend/AdminNotificationEmail.tsx
import * as React from 'react';

interface AdminNotificationEmailProps {
    firstName: string;
    lastName?: string;
    unitName: string;
    projectTitle?: string;
    notes?: string;
    customerEmail: string;
}

export const AdminNotificationEmail = ({
                                           firstName,
                                           lastName,
                                           unitName,
                                           projectTitle,
                                           notes,
                                           customerEmail
                                       }: AdminNotificationEmailProps) => (
    <div>
        <h1>Neue Buchung eingegangen!</h1>
        <p>Ein Kunde hat soeben eine Einheit gebucht. Hier sind die Details:</p>

        <h2>Kundeninformationen</h2>
        <p>
            <strong>Name:</strong> {firstName} {lastName}<br />
            <strong>Email:</strong> {customerEmail}
        </p>

        <h2>Buchungsdetails</h2>
        <p>
            <strong>Einheit:</strong> {unitName}<br />
            {projectTitle && <><strong>Projekt:</strong> {projectTitle}<br /></>}
            {notes && <><strong>Bemerkungen:</strong> {notes}<br /></>}
        </p>

        <p>Bitte überprüfen Sie die Buchung in Ihrem Admin-Bereich.</p>
    </div>
);