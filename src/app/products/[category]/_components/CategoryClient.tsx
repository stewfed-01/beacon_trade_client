"use client";

import React from "react";
import Link from "next/link";
import ProductCard from "@/components/ProductCard";
import type { CategoryDTO, ProductDTO } from "@/lib/types";
import { routes } from "@/lib/site";

interface Props {
  category: CategoryDTO;
  products: ProductDTO[];
}

export default function CategoryClient({ category, products }: Props) {
  return (
    <div className="mx-auto max-w-[1440px] px-4 py-8 md:px-margin">
      {/* Breadcrumbs */}
      <nav className="mb-6 flex items-center gap-2 text-xs font-label-spec uppercase tracking-wider text-slate-500">
        <Link href={routes.products} className="hover:text-secondary">
          Products
        </Link>
        <span>/</span>
        <span className="font-bold text-slate-900">{category.name}</span>
      </nav>

      {/* Header */}
      <div className="mb-10 border-b border-black/10 pb-8 flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <span className="text-xs font-mono uppercase tracking-wider text-secondary font-bold">
            Category Archive • {products.length} Products
          </span>
          <h1 className="mt-2 font-headline-xl text-[34px] sm:text-[44px] font-bold uppercase tracking-tight text-slate-900 leading-none">
            {category.name}
          </h1>
          {category.intro && (
            <p className="mt-3 max-w-2xl font-body-md text-slate-600">
              {category.intro}
            </p>
          )}
        </div>

        <Link
          href={routes.products}
          className="self-start md:self-auto inline-flex items-center gap-2 rounded-full border border-slate-300 bg-white px-5 py-2 text-xs font-label-spec font-bold uppercase tracking-wider text-slate-700 hover:bg-slate-100 transition-colors"
        >
          <span className="material-symbols-outlined text-[16px]">arrow_back</span>
          <span>All Categories</span>
        </Link>
      </div>

      {/* Product Grid */}
      {products.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-300 p-12 text-center bg-white">
          <p className="text-slate-500">No products found in this category currently.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {products.map((p) => (
            <ProductCard key={p.id} product={p} />
          ))}
        </div>
      )}
    </div>
  );
}
