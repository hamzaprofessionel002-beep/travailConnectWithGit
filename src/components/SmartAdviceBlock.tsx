/**
 * Smart advice block — single rotating text tip, role-aware. No media.
 */
import { useState, useEffect, useMemo } from "react";
import { Lightbulb } from "lucide-react";
import { useAppStore } from "@/store/useAppStore";

const TIPS: Record<string, string[]> = {
  worker: [
    "💡 نظّف مكان العمل قبل وبعد كل خدمة — يعطي انطباع احترافي",
    "📸 صوّر كل مشروع كملتو وزيدو في portfolio تاعك",
    "⏰ كون دائمًا في الوقت — المواعيد هي سمعتك",
    "📞 ردّ على الطلبات بسرعة — العميل يختار أول واحد يجاوبو",
    "🛠️ استعمل أدوات مليحة — الجودة تبان من التفاصيل",
    "💬 اشرح للعميل شنوة تعمل — الثقة تجيب خدمات أكثر",
    "⭐ اطلب تقييم من كل عميل راضي",
    "📍 حدّث مدينتك باش توصلك الطلبات المناسبة",
    "🔧 طوّر مهاراتك باستمرار — السوق يتبدل",
    "🤝 عامل كل عميل كأنو أول عميل",
    "💵 قدّم ديفيس مكتوب قبل ما تبدأ — يحمي بيك وبالعميل",
    "🧾 احفظ فواتير وضمانات لكل خدمة",
    "🦺 لبس معدات السلامة — صحتك قبل كلش",
    "📲 فعّل الإشعارات باش ما تفوّتش طلب جديد",
    "🌟 جاوب بأدب حتى للي ما يخدمش معاك — السمعة تبنى بالتفاصيل",
    "🚐 خمّم في تكاليف التنقل قبل ما تعطي السعر",
    "📅 نظّم أجندتك — لا تقبل بزاف خدمات في نفس النهار",
    "🤳 زيد فيديو قصير على البروفيل — يعطيك ثقة أكثر",
  ],
  company: [
    "🏢 حدّث معلومات الشركة — العملاء يحبوا يعرفوا التفاصيل",
    "📊 تابع طلبات الديفيس بانتظام",
    "👥 كبّر فريقك بالتدريب والتحفيز",
    "🎯 ركّز على تخصص واحد قبل ما توسّع",
    "📢 استثمر في السمعة — الكلمة الطيبة أحسن إشهار",
    "💼 قدّم ضمانات على الخدمات — العميل يحب الأمان",
    "🕐 حدد أوقات الاستجابة واحترمها",
    "📋 نظّم المشاريع بجداول واضحة",
    "📈 تابع KPI: نسبة قبول الديفيس، رضا العميل، مدة الاستجابة",
    "🤝 ابني شراكات مع موردين موثوقين",
    "📑 وثّق كل تدخّل بصور وتقرير قصير",
    "🎓 درّب الفريق كل 3 أشهر على معايير الجودة",
    "🌐 خلي عندك صفحة ويب أو كتالوج PDF جاهز للإرسال",
    "💳 اقبل عدة طرق دفع باش تسهّل على العميل",
    "🛡️ أمّن الفريق بتأمين مهني — ثقة أكثر للعميل",
  ],
  client: [
    "🔍 قارن بين عدة عروض قبل ما تختار",
    "📝 وصّف المشكلة بالتفصيل — تجيك عروض أدق",
    "📸 أضف صور للمشكل — الحرفي يفهم أسرع",
    "⭐ قيّم الحرفي بعد الخدمة — تساعد الآخرين",
    "📍 حدّد موقعك بدقة باش يوصلك الحرفي",
    "💰 اسأل على السعر مسبقًا — تتجنب المفاجآت",
    "🔔 فعّل الإشعارات باش ما تفوّتش الردود",
    "🤝 احترم وقت الحرفي كيما يحترم وقتك",
    "📄 اطلب ديفيس مكتوب قبل بداية الخدمة",
    "🧾 احتفظ بالفاتورة بعد الخدمة — مهمة للضمان",
    "🛠️ تأكد من شارة 'Vérifié Pro' قبل الاتصال",
    "🚪 كون موجود في الموعد — يوفر وقت الجميع",
    "🗣️ تكلم بوضوح على ما تستنّاه — يقلل سوء الفهم",
    "🧰 جهّز المكان قبل وصول الحرفي (ماء، كهرباء، أثاث…)",
    "⚠️ بلّغ على أي تصرّف غير لائق — تحمي مستعملين آخرين",
    "💬 ما تدفعش الكل قبل انتهاء الخدمة — قسّم الدفع",
    "🔒 ما تشاركش معلومات بنكية حساسة في الشات",
  ],
};

export function SmartAdviceBlock() {
  const { userRole, isLoggedIn } = useAppStore();
  const [index, setIndex] = useState(0);
  const [visible, setVisible] = useState(false);
  const [fade, setFade] = useState(true);

  const role = isLoggedIn ? (userRole || "client") : "client";
  const tips = useMemo(() => TIPS[role] || TIPS.client, [role]);

  useEffect(() => {
    const timer = setTimeout(() => setVisible(true), 300);
    return () => clearTimeout(timer);
  }, []);

  useEffect(() => {
    const interval = setInterval(() => {
      setFade(false);
      setTimeout(() => {
        setIndex((prev) => (prev + 1) % tips.length);
        setFade(true);
      }, 300);
    }, 10000);
    return () => clearInterval(interval);
  }, [tips.length]);

  return (
    <section
      className={`mx-4 mt-4 rounded-2xl border border-primary/10 bg-card/95 backdrop-blur-sm px-4 py-3 shadow-md shadow-primary/8 transition-all duration-500 ${
        visible ? "opacity-95 translate-y-0" : "opacity-0 translate-y-3"
      }`}
    >
      <div className="flex items-center gap-3">
        <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-primary/10 shrink-0">
          <Lightbulb size={16} className="text-primary/80" />
        </div>
        <p
          className={`text-sm leading-relaxed text-foreground transition-opacity duration-300 ${fade ? "opacity-100" : "opacity-0"}`}
          dir="auto"
        >
          {tips[index]}
        </p>
      </div>
    </section>
  );
}
