import { useEffect } from 'react';

export function SEO({ title, description, image }) {
  useEffect(() => {
    const defaultTitle = 'GenCart | Next-Gen AI-Driven Multi-Vendor Commerce';
    const siteTitle = title ? `${title} | GenCart` : defaultTitle;
    document.title = siteTitle;

    const defaultDesc =
      'GenCart is a next-generation multi-vendor e-commerce platform featuring AI-driven personalized recommendations, vendor analytics, and secure split checkout.';
    const finalDesc = description || defaultDesc;

    // Set meta description
    let metaDesc = document.querySelector('meta[name="description"]');
    if (!metaDesc) {
      metaDesc = document.createElement('meta');
      metaDesc.name = 'description';
      document.head.appendChild(metaDesc);
    }
    metaDesc.content = finalDesc;

    // Set OpenGraph tags
    let ogTitle = document.querySelector('meta[property="og:title"]');
    if (!ogTitle) {
      ogTitle = document.createElement('meta');
      ogTitle.setAttribute('property', 'og:title');
      document.head.appendChild(ogTitle);
    }
    ogTitle.content = siteTitle;

    let ogDesc = document.querySelector('meta[property="og:description"]');
    if (!ogDesc) {
      ogDesc = document.createElement('meta');
      ogDesc.setAttribute('property', 'og:description');
      document.head.appendChild(ogDesc);
    }
    ogDesc.content = finalDesc;

    if (image) {
      let ogImage = document.querySelector('meta[property="og:image"]');
      if (!ogImage) {
        ogImage = document.createElement('meta');
        ogImage.setAttribute('property', 'og:image');
        document.head.appendChild(ogImage);
      }
      ogImage.content = image;
    }
  }, [title, description, image]);

  return null;
}

export default SEO;
