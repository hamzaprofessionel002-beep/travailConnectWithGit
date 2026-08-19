import { createFileRoute, Link } from "@tanstack/react-router";
import { useState, useEffect, useMemo } from "react";
import { Loader2, Phone, Send, Heart, CalendarPlus } from "lucide-react";
import { type Company } from "@/data/companies";
import { fetchCompanyById } from "@/integrations/firebase/services";
import { useAppStore } from "@/store/useAppStore";
import { QuoteModal } from "@/components/QuoteModal";
import { ContactModal } from "@/components/ContactModal";
import { AppointmentBookingModal } from "@/components/AppointmentBookingModal";
import { AdminActionsBar } from "@/components/admin/AdminActionsBar";
import { useRequireAuth } from "@/hooks/useRequireAuth";

import { ProductsBlock } from "@/components/products/ProductsBlock";
import { ShowroomView } from "@/routes/showroom.$showroomId";
import { companyToShowroom } from "@/lib/company-to-showroom";
import { bumpCompanyMetric } from "@/lib/products";
import {
  subscribeShowroomItems, mergeItemsIntoShowroom,
  type ShowroomItem, type ShowroomSection,
} from "@/lib/showroom-items";
import { isFirebaseConfigured } from "@/integrations/firebase/client";

export const Route = createFileRoute("/company/$companyId")({
  component: CompanyDetailPage,
  notFoundComponent: () => (
    <div className="flex items-center justify-center min-h-screen">
      <div className="text-center">
        <p className="text-4xl">🔍</p>
        <p className="mt-2 font-medium">Entreprise non trouvée</p>
        <Link to="/" className="text-primary text-sm mt-2 inline-block">Retour</Link>
      </div>
    </div>
  ),
});

function CompanyDetailPage() {
  const { companyId } = Route.useParams();
  const { favoriteCompanies, toggleFavoriteCompany, userId, userRole } = useAppStore();
  const requireAuth = useRequireAuth();

  const [company, setCompany] = useState<Company | null>(null);
  const [loading, setLoading] = useState(true);
  const [showQuote, setShowQuote] = useState(false);
  const [showContact, setShowContact] = useState(false);
  const [showBook, setShowBook] = useState(false);
  const [items, setItems] = useState<ShowroomItem[]>([]);
  const [localItems, setLocalItems] = useState<ShowroomItem[]>([]);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    fetchCompanyById(companyId).then((c) => {
      if (cancelled) return;
      setCompany(c);
      setLoading(false);
    });
    bumpCompanyMetric(companyId, "views").catch(() => {});
    return () => { cancelled = true; };
  }, [companyId]);

  useEffect(() => {
    if (!isFirebaseConfigured) return;
    return subscribeShowroomItems(companyId, setItems);
  }, [companyId]);

  const showroom = useMemo(() => {
    if (!company) return null;
    const base = companyToShowroom(company);
    return mergeItemsIntoShowroom(base, [...localItems, ...items]);
  }, [company, items, localItems]);

  const isOwner = Boolean(userId && company && userId === company.id);
  const editable = isOwner || userRole === "admin";

  function handleLocalAdd(section: ShowroomSection, data: Record<string, unknown>) {
    setLocalItems((prev) => [
      { id: `local-${Date.now()}`, section, data, createdAt: Date.now() },
      ...prev,
    ]);
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <Loader2 className="animate-spin text-primary" size={32} />
      </div>
    );
  }

  if (!company || !showroom) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <p className="text-4xl">🔍</p>
          <p className="mt-2 font-medium">Entreprise non trouvée</p>
          <Link to="/" className="text-primary text-sm mt-2 inline-block">Retour</Link>
        </div>
      </div>
    );
  }

  const isFav = favoriteCompanies.has(company.id);

  return (
    <div className="pb-24 relative">
      <div className="absolute top-3 right-14 z-50">
        <button
          onClick={() => toggleFavoriteCompany(company.id)}
          className="size-9 rounded-full bg-black/40 backdrop-blur flex items-center justify-center text-white active:scale-90 transition-transform"
          aria-label="Favori"
        >
          <Heart size={16} className={isFav ? "fill-destructive text-destructive" : ""} />
        </button>
      </div>

      <ShowroomView
        sr={showroom}
        backHref="/browse"
        editable={editable}
        companyId={company.id}
        ownerUid={userId}
        userItems={items}
        onLocalAdd={handleLocalAdd}
        footer={
          <>
            <div className="px-4 mt-5">
              <AdminActionsBar kind="company" id={company.id} label={company.name} />
            </div>
            <ProductsBlock companyId={company.id} companyName={company.name} />
          </>
        }
      />

      <div className="fixed bottom-0 left-0 right-0 z-50 bg-card border-t border-border safe-bottom">
        <div className="max-w-lg mx-auto flex gap-2 px-4 py-3">
          <button onClick={() => requireAuth(() => setShowContact(true), { message: "Connectez-vous pour contacter", hint: "L'appel et WhatsApp sont réservés aux membres connectés." })} className="flex-1 flex items-center justify-center gap-2 h-11 rounded-xl bg-secondary text-sm font-medium active:scale-[0.97] transition-transform">
            <Phone size={16} /> Contacter
          </button>
          <button onClick={() => requireAuth(() => setShowBook(true), { message: "Connectez-vous pour planifier", hint: "Le rendez-vous a besoin de votre compte." })} className="flex-1 flex items-center justify-center gap-2 h-11 rounded-xl bg-secondary text-sm font-medium active:scale-[0.97] transition-transform">
            <CalendarPlus size={16} /> RDV
          </button>
          <button onClick={() => requireAuth(() => setShowQuote(true), { message: "Connectez-vous pour demander un devis", hint: "L'entreprise a besoin d'un destinataire pour vous répondre." })} className="flex-1 flex items-center justify-center gap-2 h-11 rounded-xl bg-primary text-primary-foreground text-sm font-medium active:scale-[0.97] transition-transform">
            <Send size={16} /> Devis
          </button>
        </div>
      </div>

      {showQuote && <QuoteModal name={company.name} targetType="company" targetId={company.id} onClose={() => setShowQuote(false)} />}
      {showContact && <ContactModal name={company.name} phone={company.phone} onClose={() => setShowContact(false)} />}
      {showBook && <AppointmentBookingModal proId={company.id} proName={company.name} proType="company" onClose={() => setShowBook(false)} />}
    </div>
  );
}
