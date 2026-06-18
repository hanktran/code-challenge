import { SwapForm } from './components/SwapForm';
import './App.css';

export default function App() {
  return (
    <div className="app-shell">
      <div className="app-glow app-glow--1" aria-hidden="true" />
      <div className="app-glow app-glow--2" aria-hidden="true" />
      <main className="app-main">
        <SwapForm />
        <footer className="app-footer">
          Prices from interview.switcheo.com · demo only
        </footer>
      </main>
    </div>
  );
}
