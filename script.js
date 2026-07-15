// Variables
let restaurantName = "Tasty Bites";
let totalOrders = 0;

// Function
function greetCustomer(name) {
  return "Welcome to " + restaurantName + ", " + name + "!";
}

console.log(greetCustomer("Priya"));

// A function that adds to an order count
function newOrder() {
  totalOrders = totalOrders + 1;
  console.log("Total orders today: " + totalOrders);
}

newOrder();
newOrder();
// A fake function that simulates fetching data (takes 2 seconds)
function getMenuFromServer() {
  return new Promise(function(resolve) {
    setTimeout(function() {
      resolve([
        { name: "Chicken 65", price: 180 },
        { name: "Fried Rice", price: 150 }
      ]);
    }, 2000);
  });
}

// An async function to use it
async function loadMenu() {
  console.log("Loading menu...");
  let menu = await getMenuFromServer();
  console.log("Menu loaded:", menu);
}

loadMenu();