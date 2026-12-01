'use client';

// Rendered from a client component so it shares one react-toastify instance with the
// forms calling toast(); mounted from the server layout, toasts never appeared.
import { ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';

export default function ToastProvider() {
  return <ToastContainer />;
}
