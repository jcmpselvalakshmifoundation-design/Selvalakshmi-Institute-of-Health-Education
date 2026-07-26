const fs = require('fs');
let content = fs.readFileSync('src/App.tsx', 'utf-8');

content = content.replace(
  'function App() {',
  `function AppContent() {
  const { isLoading } = useStore();
  
  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-sage-50 text-sage-900">
         <div className="flex flex-col items-center gap-4">
             <div className="w-12 h-12 border-4 border-sage-300 border-t-sage-600 rounded-full animate-spin" />
             <p className="font-medium text-lg animate-pulse">Loading data...</p>
         </div>
      </div>
    );
  }

  return (
      <Router>
        <div className="min-h-screen flex flex-col font-sans text-slate-800 bg-sage-50">
          <Navigation />
          <main className="flex-1 flex flex-col">
            <Routes>
              <Route path="/" element={<Home />} />
              <Route path="/courses" element={<Courses />} />
              <Route path="/register" element={<Register />} />
              <Route path="/appointment" element={<Appointment />} />
              <Route path="/webinar" element={<WebinarLanding />} />
              <Route path="/login" element={<Login />} />
              <Route path="/privacy" element={<Privacy />} />
              <Route path="/terms" element={<Terms />} />
              <Route path="/refund" element={<Refund />} />
              <Route path="/success" element={<PaymentResult status="success" />} />
              <Route path="/cancel" element={<PaymentResult status="cancel" />} />
              <Route path="/dashboard" element={
                <ProtectedStudent>
                  <Dashboard />
                </ProtectedStudent>
              } />
              <Route path="/admin" element={
                <ProtectedAdmin>
                  <Admin />
                </ProtectedAdmin>
              } />
            </Routes>
          </main>
          
          <FloatingActions />
          
          <Footer />
        </div>
      </Router>
  );
}

export default function App() {`
);

content = content.replace(
  /<Router>[\s\S]*<\/Router>/,
  '<AppContent />'
);

fs.writeFileSync('src/App.tsx', content);
console.log("Updated App.tsx");
