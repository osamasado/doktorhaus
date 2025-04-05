export function BookingEmail({
                                             firstName,
                                             lastName,
                                             unitName,
                                             projectTitle,
                                             notes,
                                         }: {
    firstName: string;
    lastName: string;
    unitName: string;
    projectTitle?: string;
    notes: string;
}) {
    return (
        <div>
            <h1>Buchungsdetails</h1>
            <p>Lieber Kunde {firstName} {lastName},</p>
            <p>Ihre Buchung für die Einheit <strong>{unitName}</strong> wurde erhalten!</p>
            <p>Buchungsdetails:</p>
            <ul>
                <li>Einheit: {unitName}</li>
                <li>Projekt: {projectTitle}</li>
                <li>Notizen: {notes}</li>
            </ul>
            <p>Wir werden Sie bald kontaktieren, um Ihre Buchung zu bestätigen.</p>
            <p>Vielen Dank!</p>
            <p>Ihre Doktorhaus Team</p>
        </div>
    );
}