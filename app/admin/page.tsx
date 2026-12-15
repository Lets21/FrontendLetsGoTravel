"use client";
import { useState, useEffect } from "react";
import { apiFetch } from "@/lib/api";

// Define el tipo del formulario
type FormDataState = {
  name: string;
  description: string;
  price: string;
  image: File | null;
};

export default function AdminPanel() {
  const [destinations, setDestinations] = useState<any[]>([]);
  // Aquí tipamos el estado:
  const [formData, setFormData] = useState<FormDataState>({
    name: "",
    description: "",
    price: "",
    image: null,
  });
  const [token, setToken] = useState("");

  useEffect(() => {
    // Cargar destinos
    apiFetch("/api/destinations")
      .then(res => res.json())
      .then(data => setDestinations(data));
  }, []);

  const handleSubmit = async (e: any) => {
    e.preventDefault();
    const form = new FormData();
    form.append("name", formData.name);
    form.append("description", formData.description);
    form.append("price", formData.price);
    if (formData.image) form.append("image", formData.image);

    const res = await apiFetch("/api/destinations", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${token}`
      },
      body: form
    });
    if (res.ok) {
      alert("Destino creado!");
      window.location.reload();
    }
  };

  const handleDelete = async (id: string) => {
    const res = await apiFetch(`/api/destinations/${id}`, {
      method: "DELETE",
      headers: {
        Authorization: `Bearer ${token}`
      }
    });
    if (res.ok) {
      alert("Destino eliminado!");
      setDestinations(destinations.filter((d: any) => d._id !== id));
    }
  };

  return (
    <div className="p-0 sm:p-6">
      <h1 className="text-2xl font-bold">Panel de Administración</h1>
      
      <div className="mt-4">
        <input type="text" placeholder="Token JWT" className="w-full border p-2 sm:w-auto" onChange={e => setToken(e.target.value)} />
      </div>

      <form onSubmit={handleSubmit} className="mt-4 space-y-2">
        <input type="text" placeholder="Nombre" className="w-full border p-2 sm:w-auto" onChange={e => setFormData({ ...formData, name: e.target.value })} />
        <input type="text" placeholder="Descripción" className="w-full border p-2 sm:w-auto" onChange={e => setFormData({ ...formData, description: e.target.value })} />
        <input type="number" placeholder="Precio" className="w-full border p-2 sm:w-auto" onChange={e => setFormData({ ...formData, price: e.target.value })} />
        {/* Aquí NO CAMBIA, TypeScript ya no se quejará */}
        <input
          type="file"
          onChange={e =>
            setFormData({
              ...formData,
              image: e.target.files && e.target.files.length > 0 ? e.target.files[0] : null,
            })
          }
        />
        <button type="submit" className="w-full bg-blue-500 px-4 py-2 text-white sm:w-auto">Crear</button>
      </form>

      <h2 className="text-xl font-bold mt-8">Lista de destinos</h2>
      <ul>
        {destinations.map((dest: any) => (
          <li key={dest._id} className="flex justify-between items-center border-b py-2">
            <span>{dest.name}</span>
            <button className="bg-red-500 text-white px-3 py-1" onClick={() => handleDelete(dest._id)}>Eliminar</button>
          </li>
        ))}
      </ul>
    </div>
  );
}
