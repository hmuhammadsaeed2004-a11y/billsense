import './globals.css';

export const metadata = {
  title: 'BillSense — AI Electricity Bill & Tariff Slab Analyzer',
  description:
    'Analyze household electricity bills with AI vision, monitor the 200 kWh Protected Domestic Tariff Slab, and get bilingual English & Urdu appliance savings plans.',
  icons: {
    icon: '/images/billsense-logo.png',
  },
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Alata&family=Instrument+Sans:wght@400;500;600;700&family=Noto+Nastaliq+Urdu:wght@400;500;600&family=Source+Code+Pro:wght@400;500;600&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="bg-light-surface text-light-on-surface font-body antialiased min-h-screen">
        {children}
      </body>
    </html>
  );
}
