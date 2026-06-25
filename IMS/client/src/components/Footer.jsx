export default function Footer() {
  return (
    <footer className="border-t border-slate-800 py-6 px-4 mt-auto text-center text-slate-500 text-sm flex flex-col items-center justify-center gap-1">
      <p>© {new Date().getFullYear()} Internship Management System. All rights reserved.</p>
      <p className="font-medium text-slate-400">Created By Amar Methre</p>
    </footer>
  );
}
