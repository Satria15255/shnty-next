"use client";

export default function DeleteButton() {
  return (
    <button className="btn-outline" onClick={(e) => { if (!confirm("Delete this product?")) e.preventDefault(); }}>
      Delete
    </button>
  );
}
