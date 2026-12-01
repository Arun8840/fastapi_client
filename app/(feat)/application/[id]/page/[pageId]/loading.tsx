import { Spinner } from "@/components/ui/spinner";

export default function PageLoading() {
  return (
    <section className="size-full flex justify-center items-center">
      <Spinner />
    </section>
  );
}
