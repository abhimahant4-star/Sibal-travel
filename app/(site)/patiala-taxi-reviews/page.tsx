import { TestimonialCard } from "@/components/shared/cards";
import { BookingCta } from "@/components/shared/cta";
import { Guide } from "@/components/shared/guide";
import { PageHero } from "@/components/shared/page-hero";
import { Pagination } from "@/components/shared/pagination";
import { ReviewForm } from "@/components/shared/review-form";
import { getSettings, getTestimonials } from "@/lib/data";
import { PATHS } from "@/lib/paths";
import { pageMetadata } from "@/lib/seo";
import { cityOf, reviewsGuide } from "@/lib/seo-copy";

export const generateMetadata = async () => {
  const s = await getSettings(), c = cityOf(s), n = s.company.name;
  return pageMetadata(`Customer Reviews of Our ${c} Taxis`, `Read ${n} reviews from travellers who booked a taxi in ${c}, and share your own with a rating and a photo.`, PATHS.reviews, undefined, [`${n} reviews`, `${c} taxi reviews`, `best taxi service in ${c}`]);
};
const PER_PAGE = 12;

export default async function Reviews({ searchParams }: { searchParams: Promise<{ page?: string }> }) {
  const [s, reviews, params] = await Promise.all([getSettings(), getTestimonials(), searchParams]);
  const pages = Math.max(1, Math.ceil(reviews.length / PER_PAGE));
  const page = Math.min(pages, Math.max(1, Number.parseInt(String(params.page)) || 1));
  const average = reviews.reduce((sum, r) => sum + r.rating, 0) / (reviews.length || 1);
  return (
    <>
      <PageHero title={`${s.company.name} reviews`} text="Travelled with us? Tell others how it went." trail={[["Reviews", PATHS.reviews]]} image="/cars/himalayan-road.webp">
        <a href="#write" className="btn btn-light mt-7 lg:hidden">Write a review</a>
      </PageHero>
      <section className="band">
        <div className="shell grid gap-12 lg:grid-cols-[1.6fr_1fr]">
          <div>
            {reviews.length ? (
              <>
                <h2 className="h2">What our customers say</h2>
                <p className="mt-3 text-lg text-slate"><span className="font-display text-2xl font-bold text-ink">{average.toFixed(1)}</span> out of 5, from {reviews.length} review{reviews.length > 1 && "s"}</p>
                <div className="mt-8 grid gap-5 md:grid-cols-2">{reviews.slice((page - 1) * PER_PAGE, page * PER_PAGE).map((t) => <TestimonialCard key={t._id} t={t} />)}</div>
                <Pagination page={page} pages={pages} params={{}} path={PATHS.reviews} />
              </>
            ) : (
              <><h2 className="h2">Be the first to review us</h2><p className="lede">No reviews have been published yet. If you have travelled with us, we would love to hear about it.</p></>
            )}
          </div>
          <div id="write" className="card h-fit scroll-mt-28 p-6 sm:p-7">
            <h2 className="mb-5 text-2xl font-bold">Write a review</h2>
            <ReviewForm />
          </div>
        </div>
      </section>
      <Guide guide={reviewsGuide(s)} tinted />
      <BookingCta settings={s} />
    </>
  );
}
