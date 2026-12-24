"use client";

export default function DeleteButton() {
  return (
    <button className="btn-outline" onClick={(e) => { if (!confirm("Hapus produk ini?")) e.preventDefault(); }}>
      Hapus
    </button>
  );
}
