import { redirect } from "next/navigation";

// Oud adres van de 404-pagina. Die staat nu in app/FOUT_404.
export default function OudAdres() {
  redirect("/FOUT_404");
}
