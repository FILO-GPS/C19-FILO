import Link from 'next/link';

export default function Home() {
  return (
    <main className="min-h-screen bg-gray-50 flex flex-col items-center justify-center p-8">
      <div className="max-w-md w-full bg-white p-8 rounded-lg shadow-md border border-gray-100 text-center">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">FILO</h1>
        <p className="text-sm text-gray-600 mb-6">
          Feedback for Intentional Learning and Ownership
        </p>
        <div className="space-y-4">
          <div className="p-4 bg-orange-50 rounded-md border border-orange-100">
            <h2 className="text-md font-semibold text-orange-900 mb-1">
              Hai già un account?
            </h2>
            <p className="text-xs text-orange-700 mb-3">
              Effettua il login per accedere alla tua area riservata.
            </p>
            <Link
              href="/login"
              className="inline-block w-full bg-orange-700 text-white py-2 px-4 rounded-md hover:bg-orange-800 transition text-sm font-medium"
            >
              Accedi
            </Link>
          </div>

          <div className="p-4 bg-blue-50 rounded-md border border-blue-100">
            <h2 className="text-md font-semibold text-blue-900 mb-1">
              Sei un Utente Didattico?
            </h2>
            <p className="text-xs text-blue-700 mb-3">
              Attiva il tuo account tramite il PIN ricevuto via e-mail.
            </p>
            <Link
              href="/primo-accesso"
              className="inline-block w-full bg-blue-600 text-white py-2 px-4 rounded-md hover:bg-blue-700 transition text-sm font-medium"
            >
              Primo accesso
            </Link>
          </div>
        </div>
      </div>
    </main>
  );
}
