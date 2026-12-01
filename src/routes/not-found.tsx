import { Link } from "react-router";
import { pageMeta, titleFor } from "~/ui/meta";
import { PageTitle, rise } from "~/ui/parts";

export const meta = () => [
  ...pageMeta({ title: titleFor("tidak ditemukan") }),
  { name: "robots", content: "noindex" },
];

export default function NotFound() {
  return (
    <>
      <PageTitle lead="lengan robotku sudah mencari ke seluruh meja, tapi halaman ini tidak ada.">
        hmm, kosong
      </PageTitle>
      <div className="lnk r" style={rise(2)}>
        <Link to="/">← kembali ke meja</Link>
        <Link to="/proyek">lihat proyek →</Link>
      </div>
    </>
  );
}
