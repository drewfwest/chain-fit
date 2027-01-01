// Both tickets are tagged with the same area of the product.
module.exports = (finished, open) => open.area !== '' && open.area === finished.area;
