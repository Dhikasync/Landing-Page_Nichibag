import mongoose from 'mongoose';

// Gunakan model kanonik yang sama dengan seed dan route lain. Mendefinisikan
// ulang skema di sini membuat field seperti `nama` terbuang (strict schema).
import Carousel from './Carousel.js';
import FeaturedProduct from './FeaturedProduct.js';
import Category from './Category.js';

// Skema untuk tombol di Hero Section
const heroButtonSchema = new mongoose.Schema({
  buttonText: { type: String, default: 'Order Now' },
  buttonLink: { type: String, default: '' },
});

export const HeroButton =
  mongoose.models.HeroButton || mongoose.model('HeroButton', heroButtonSchema);

export { Carousel, FeaturedProduct, Category };
