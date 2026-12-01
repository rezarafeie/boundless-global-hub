import { Link } from "react-router-dom";
import Layout from "../components/Layout";

export default function NotFound() {
  return (
    <Layout>
      <div className="v2-container py-28 text-center">
        <div className="text-7xl font-extrabold text-[rgb(var(--brand))]">۴۰۴</div>
        <p className="mt-4 text-lg font-bold">صفحه‌ای که دنبالش بودی پیدا نشد</p>
        <Link to="/" className="v2-btn-dark mt-6">بازگشت به خانه</Link>
      </div>
    </Layout>
  );
}
