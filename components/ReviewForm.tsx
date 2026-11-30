"use client";

import { useActionState, useState } from "react";
import { submitReviewAction, type ReviewState } from "@/app/actions/review";

export function ReviewForm({
  productId,
  slug,
  initialRating = 0,
  initialComment = "",
}: {
  productId: string;
  slug: string;
  initialRating?: number;
  initialComment?: string;
}) {
  const [state, action, pending] = useActionState<ReviewState, FormData>(
    submitReviewAction.bind(null, productId, slug),
    undefined,
  );
  const [rating, setRating] = useState(initialRating);

  return (
    <form action={action} className="space-y-4 rounded-2xl border border-line p-5">
      <h3 className="text-sm font-extrabold">{initialRating ? "Sửa đánh giá của bạn" : "Viết đánh giá"}</h3>

      <fieldset>
        <legend className="label">Chất lượng sản phẩm</legend>
        <div className="flex gap-1" role="radiogroup" aria-label="Số sao">
          {[1, 2, 3, 4, 5].map((n) => (
            <label key={n} className="cursor-pointer">
              <input
                type="radio"
                name="rating"
                value={n}
                checked={rating === n}
                onChange={() => setRating(n)}
                className="sr-only"
              />
              <span className={`text-2xl ${n <= rating ? "text-amber-500" : "text-gray-300"}`} aria-label={`${n} sao`}>
                ★
              </span>
            </label>
          ))}
        </div>
      </fieldset>

      <div>
        <label htmlFor="comment" className="label">
          Nhận xét
        </label>
        <textarea
          id="comment"
          name="comment"
          rows={3}
          required
          defaultValue={initialComment}
          placeholder="Chất vải, form dáng, size bạn đã mặc…"
          className="input"
        />
      </div>

      {state?.error && (
        <p role="alert" className="text-sm font-semibold text-coral">
          {state.error}
        </p>
      )}
      {state?.ok && <p className="text-sm font-semibold text-emerald-600">Cảm ơn bạn đã đánh giá!</p>}

      <button className="btn-primary" disabled={pending}>
        {pending ? "Đang gửi…" : "Gửi đánh giá"}
      </button>
    </form>
  );
}
