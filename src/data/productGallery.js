// Additional views for original catalog products, without changing database records.
// Canon, MSI and JBL manufacturer galleries; iPhone retailer product gallery.
const supplementalViews = {
  "canon-eos-camera": {
    "base": "/assets/imgEos250D03500X5001.png",
    "color": "#000000",
    "views": [
      "https://i1.adis.ws/i/canon/3454C008_EOS-250D-BLACK%2B18-55-III_06?aspect=1%3A1&bg=rgb%28245%2C246%2C246%29&fmt=webp&qlt=80&sm=aspect&w=940",
      "https://i1.adis.ws/i/canon/3454C008_EOS-250D-BLACK%2B18-55-III_08?aspect=1%3A1&bg=rgb%28245%2C246%2C246%29&fmt=webp&qlt=80&sm=aspect&w=940",
      "https://i1.adis.ws/i/canon/3454C008_EOS-250D-BLACK%2B18-55-III_09?aspect=1%3A1&bg=rgb%28245%2C246%2C246%29&fmt=webp&qlt=80&sm=aspect&w=940",
      "https://i1.adis.ws/i/canon/3454C008_EOS-250D-BLACK%2B18-55-III_10?aspect=1%3A1&bg=rgb%28245%2C246%2C246%29&fmt=webp&qlt=80&sm=aspect&w=940"
    ]
  },
  "ips-gaming-monitor": {
    "base": "/assets/imgG27Cq4500X5001.png",
    "color": "#000000",
    "views": [
      "https://storage-asset.msi.com/global/picture/product/product_7_20190820091459_5d5bba138d81a.webp",
      "https://storage-asset.msi.com/global/picture/product/product_6_20190820091456_5d5bba10c62e5.webp",
      "https://storage-asset.msi.com/global/picture/product/product_2_20190820091457_5d5bba11b7db3.webp",
      "https://storage-asset.msi.com/global/picture/product/product_10_20190820091458_5d5bba1293bdc.webp"
    ]
  },
  "jbl-speaker": {
    "base": "/assets/imgJblBoombox2Hero020X111.png",
    "color": "#000000",
    "views": [
      "https://pl.jbl.com/dw/image/v2/AAUJ_PRD/on/demandware.static/-/Sites-masterCatalog_Harman/default/dw2ca96ffd/JBL_BOOMBOX_2_FRONT_004%20MAIN_x2.png?sfrm=png&sw=537",
      "https://pl.jbl.com/dw/image/v2/AAUJ_PRD/on/demandware.static/-/Sites-masterCatalog_Harman/default/dw507997cd/JBL_BOOMBOX_2_backside.png?sfrm=png&sw=537",
      "https://pl.jbl.com/dw/image/v2/AAUJ_PRD/on/demandware.static/-/Sites-masterCatalog_Harman/default/dw9c708b67/JBL_BOOMBOX_2_LEFT%20focus%20stack_x2.png?sfrm=png&sw=537",
      "https://pl.jbl.com/dw/image/v2/AAUJ_PRD/on/demandware.static/-/Sites-masterCatalog_Harman/default/dwbd0c57c9/JBL_BOOMBOX_2_bottomside.png?sfrm=png&sw=537"
    ]
  },
  "iphone-14": {
    "base": "/assets/imgHeroEndframeCvklg0Xk3W6ELarge2.png",
    "color": null,
    "views": [
      "https://images.brownthomas.com/bta/2000415239_02.jpg?%24pdp_zoom%24=",
      "https://images.brownthomas.com/bta/2000415239_03.jpg?%24pdp_zoom%24="
    ]
  },
  "soccer-cleats": {
    "base": "/assets/imgCopaSense1.png",
    "color": "#EEFF61",
    "views": [
      "/assets/gallery/cleats-side.png",
      "/assets/gallery/cleats-sole.png"
    ]
  }
};

export function uniqueImages(images) {
  return [...new Set((Array.isArray(images) ? images : []).filter(s => typeof s === 'string' && s.trim()).map(s => s.trim()))];
}
export function productGallery(product, color) {
  let photos;
  if (color) {
    const specific = uniqueImages(product.colorImages?.[color]);
    if (specific.length) photos = specific;
    else if (Object.keys(product.colorImages || {}).length) return [];
    else if (product.colors?.length && color !== product.colors[0]) return [];
  }
  photos ??= uniqueImages([product.image, ...uniqueImages(product.gallery)]);
  const extra = supplementalViews[product.id];
  // Do not override administrator-uploaded photographs or mix colors.
  if (!extra || photos.length !== 1 || photos[0] !== extra.base || product.image !== extra.base) return photos;
  if (color && (!extra.color || color.toLowerCase() !== extra.color.toLowerCase())) return photos;
  return uniqueImages([...photos, ...extra.views]);
}
