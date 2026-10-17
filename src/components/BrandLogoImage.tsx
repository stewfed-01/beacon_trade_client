"use client";

import React, { useState, useEffect } from "react";

export const LOCAL_BRAND_LOGOS: Record<string, string> = {
  "3m": "/threeM.png",
  "dow": "/dow.png",
  "dowsil": "/dow.png",
  "boss": "/boss.png",
  "mccoy-soudal": "/mccoy_soudal.png",
  "mccoy": "/mccoy_soudal.png",
  "soudal": "/soudal.png",
  "enox": "/enox.png",
  "hilti": "/hiltilogo.svg",
  "fischer": "/fisher.png",
  "fisher": "/fisher.png",
  "alstrong": "/alstrong.png",
  "timex": "/timexbond.png",
  "timexbond": "/timexbond.png",
  "timex-bond": "/timexbond.png",
};

/**
 * Returns the local fallback logo in /public for a given brand name or slug.
 */
export function getLocalBrandLogo(identifier?: string | null): string | null {
  if (!identifier) return null;
  const lower = identifier.toLowerCase().trim();

  // Special multi-word matchers
  if (lower.includes("mccoy")) return "/mccoy_soudal.png";
  if (lower.includes("soudal")) return "/soudal.png";
  if (lower.includes("timex")) return "/timexbond.png";
  if (lower.includes("dowsil") || lower.includes("dow")) return "/dow.png";

  for (const [key, path] of Object.entries(LOCAL_BRAND_LOGOS)) {
    if (lower.includes(key) || key.includes(lower)) {
      return path;
    }
  }
  return null;
}

interface BrandLogoImageProps {
  brandName: string;
  brandSlug?: string;
  cloudinaryUrl?: string | null;
  className?: string;
  containerClassName?: string;
  alt?: string;
  fallbackTextClassName?: string;
}

/**
 * BrandLogoImage renders the fast local /public logo immediately,
 * preloads the remote Cloudinary logo in the background, and seamlessly
 * cross-fades into the Cloudinary logo once loaded without the user noticing.
 */
export default function BrandLogoImage({
  brandName,
  brandSlug,
  cloudinaryUrl,
  className = "h-full w-full object-contain",
  containerClassName = "",
  alt,
  fallbackTextClassName = "font-headline-sm text-sm font-semibold uppercase tracking-wider text-slate-700",
}: BrandLogoImageProps) {
  const localSrc = getLocalBrandLogo(brandSlug) || getLocalBrandLogo(brandName);
  const targetCloudinaryUrl =
    cloudinaryUrl && cloudinaryUrl.startsWith("http") ? cloudinaryUrl : null;

  const [isCloudinaryLoaded, setIsCloudinaryLoaded] = useState(false);
  const [hasCloudinaryError, setHasCloudinaryError] = useState(false);
  const [hasLocalError, setHasLocalError] = useState(false);

  // If Cloudinary URL changes, reset state
  useEffect(() => {
    setIsCloudinaryLoaded(false);
    setHasCloudinaryError(false);
  }, [targetCloudinaryUrl]);

  const hasAnyLogo = (localSrc && !hasLocalError) || (targetCloudinaryUrl && !hasCloudinaryError);

  if (!hasAnyLogo) {
    return (
      <span className={fallbackTextClassName}>
        {brandName}
      </span>
    );
  }

  return (
    <div className={`relative inline-flex items-center justify-center ${containerClassName}`}>
      {/* 1. Instant Local Image (Pre-rendered from /public for zero network delay) */}
      {localSrc && !hasLocalError && (
        <img
          src={localSrc}
          alt={alt || `${brandName} logo`}
          className={`${className} transition-opacity duration-500 ease-out`}
          onError={() => setHasLocalError(true)}
          loading="eager"
        />
      )}

      {/* 2. Cloudinary Remote Image (Gracefully fades in over the local image once loaded) */}
      {targetCloudinaryUrl && !hasCloudinaryError && (
        <img
          src={targetCloudinaryUrl}
          alt={alt || `${brandName} logo`}
          onLoad={() => setIsCloudinaryLoaded(true)}
          onError={() => setHasCloudinaryError(true)}
          className={`${localSrc && !hasLocalError ? "absolute inset-0" : ""} ${className} transition-opacity duration-500 ease-out ${
            isCloudinaryLoaded
              ? "opacity-100"
              : localSrc && !hasLocalError
              ? "opacity-0 pointer-events-none"
              : "opacity-100"
          }`}
          loading="lazy"
        />
      )}
    </div>
  );
}
