// js/products.js - Single source of truth for all product data
const products = [
  // Pizza
  {id: 1, name: 'Chicken Pizza', category: 'Pizza', price: 450, description: 'Succulent chicken on a crisp base with herbs and spices.', image: 'assets/images/menu/chicken-pizza.jpg', rating: 4.5, popularity: 90, available: true},
  {id: 2, name: 'Cheese Pizza', category: 'Pizza', price: 400, description: 'Melted mozzarella cheese goodness on a golden crust.', image: 'assets/images/menu/cheese-pizza.jpg', rating: 4.3, popularity: 85, available: true},
  {id: 3, name: 'Veg Pizza', category: 'Pizza', price: 350, description: 'Fresh veggies with aromatic herbs and tomato sauce.', image: 'assets/images/menu/veg-pizza.jpg', rating: 4.2, popularity: 80, available: true},
  // Burger
  {id: 4, name: 'Chicken Burger', category: 'Burger', price: 250, description: 'Juicy chicken patty with fresh lettuce and mayo.', image: 'assets/images/menu/chicken-burger.jpg', rating: 4.4, popularity: 75, available: true},
  {id: 5, name: 'Cheese Burger', category: 'Burger', price: 280, description: 'Beef patty topped with melted cheese and pickles.', image: 'assets/images/menu/cheese-burger.jpg', rating: 4.5, popularity: 78, available: true},
  // Momo
  {id: 6, name: 'Steam Momo', category: 'Momo', price: 150, description: 'Steamed dumplings served with spicy tomato chutney.', image: 'assets/images/menu/steam-momo.jpg', rating: 4.6, popularity: 70, available: true},
  {id: 7, name: 'Fried Momo', category: 'Momo', price: 180, description: 'Crispy fried dumplings with a golden crunch.', image: 'assets/images/menu/fried-momo.jpg', rating: 4.4, popularity: 68, available: true},
  {id: 8, name: 'Chicken C-Momo', category: 'Momo', price: 200, description: 'Cheesy chicken-filled momo with rich sauce.', image: 'assets/images/menu/chicken-c-momo.jpg', rating: 4.7, popularity: 72, available: true},
  // Chowmein
  {id: 9, name: 'Veg Chowmein', category: 'Chowmein', price: 150, description: 'Stir-fried noodles with fresh seasonal vegetables.', image: 'assets/images/menu/veg-chowmein.jpg', rating: 4.3, popularity: 65, available: true},
  {id: 10, name: 'Chicken Chowmein', category: 'Chowmein', price: 180, description: 'Noodles tossed with tender chicken pieces.', image: 'assets/images/menu/chicken-chowmein.jpg', rating: 4.5, popularity: 68, available: true},
  // Snacks
  {id: 11, name: 'French Fries', category: 'Snacks', price: 120, description: 'Golden crispy fries with ketchup on the side.', image: 'assets/images/menu/french-fries.jpg', rating: 4.2, popularity: 60, available: true},
  {id: 12, name: 'Chicken Nuggets', category: 'Snacks', price: 200, description: 'Breaded chicken bites, crispy and tender.', image: 'assets/images/menu/chicken-nuggets.jpg', rating: 4.4, popularity: 62, available: true},
  {id: 13, name: 'Sandwich', category: 'Snacks', price: 180, description: 'Fresh veggie and cheese sandwich on toasted bread.', image: 'assets/images/menu/sandwich.jpg', rating: 4.1, popularity: 58, available: true},
  // Drinks
  {id: 14, name: 'Cold Coffee', category: 'Drinks', price: 150, description: 'Iced coffee blended with milk and cream.', image: 'assets/images/menu/cold-coffee.jpg', rating: 4.5, popularity: 77, available: true},
  {id: 15, name: 'Milkshake', category: 'Drinks', price: 180, description: 'Thick creamy milkshake in classic flavors.', image: 'assets/images/menu/milkshake.jpg', rating: 4.6, popularity: 80, available: true},
  {id: 16, name: 'Soft Drinks', category: 'Drinks', price: 80, description: 'Refreshing carbonated drinks to quench your thirst.', image: 'assets/images/menu/soft-drinks.jpg', rating: 4.0, popularity: 55, available: true},
];
