// Import Node.js readline/promises for receiving asynchronous terminal input.
const readline = require("node:readline/promises");

// Create the readline interface using keyboard input and terminal output.
const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout,
});

// Store the five vehicle types and their daily rental prices.
const vehicles = [
  { name: "Small Car", rate: 45 },
  { name: "Sedan", rate: 60 },
  { name: "SUV", rate: 85 },
  { name: "Luxury Car", rate: 120 },
  { name: "Van", rate: 100 },
];

// Store the three optional services and their prices.
const services = [
  { name: "GPS Navigation", price: 10 },
  { name: "Child Seat", price: 8 },
  { name: "Insurance", price: 15 },
];

// Ask for a valid integer and repeat if the customer enters invalid data.
async function askInteger(question, allowZero) {
  while (true) {
    const answer = await rl.question(question); // Read one terminal response.
    const value = Number(answer); // Convert the response from text to a number.

    // Check that the value is a whole number and meets the minimum requirement.
    if (Number.isInteger(value) && value >= 0 && (allowZero || value > 0)) {
      return value; // Return the validated number.
    }

    // Display an error and repeat the question for invalid input.
    console.log(
      allowZero
        ? "Invalid input. Enter a whole number of 0 or more."
        : "Invalid input. Enter a positive whole number."
    );
  }
}

// Ask a Yes/No question using 1 for Yes and 0 for No.
async function askYesNo(question) {
  while (true) {
    const answer = await rl.question(question); // Read the customer's response.

    // Return true for 1 and false for 0.
    if (answer.trim() === "1") return true;
    if (answer.trim() === "0") return false;

    // Repeat the question when the answer is not 1 or 0.
    console.log("Invalid input. Enter 1 for Yes or 0 for No.");
  }
}

// Run the complete CityDrive booking process.
async function main() {
  try {
    // Display the welcome message.
    console.log("Welcome to CityDrive Car Rental!\n");

    // Create an array to store vehicle information and selected quantities.
    const vehicleItems = [];

    // Loop through every vehicle type and ask for its quantity.
    for (const vehicle of vehicles) {
      const quantity = await askInteger(
        `How many ${vehicle.name}s? `, // Prompt for this vehicle's quantity.
        true // Zero is allowed when the vehicle is not required.
      );

      // Save the vehicle details and quantity in the vehicleItems array.
      vehicleItems.push({
        name: vehicle.name,
        rate: vehicle.rate,
        quantity: quantity,
      });
    }

    // Ask for the rental period and require at least one day.
    const rentalDays = await askInteger(
      "How many days do you want to rent? ",
      false
    );

    // Calculate each vehicle line cost using quantity × daily rate × days.
    for (const item of vehicleItems) {
      item.lineCost = item.quantity * item.rate * rentalDays;
    }

    // Add all vehicle line costs to obtain the vehicle rental total.
    const vehicleSubtotal = vehicleItems.reduce(
      (total, item) => total + item.lineCost,
      0
    );

    // Apply the $30 discount only when the pre-service subtotal is at least $300.
    const discount = vehicleSubtotal >= 300 ? 30 : 0;

    // Create an array to store the optional-service choices.
    const serviceItems = [];

    // Loop through each optional service and ask whether it is required.
    for (const service of services) {
      const selected = await askYesNo(
        `Do you want ${service.name}? (1=Yes, 0=No): `
      );

      // Store the service name, price and whether it was selected.
      serviceItems.push({
        name: service.name,
        price: service.price,
        selected: selected,
      });
    }

    // Add the prices of selected services to obtain the service subtotal.
    const serviceSubtotal = serviceItems.reduce(
      (total, service) =>
        total + (service.selected ? service.price : 0),
      0
    );

    // Calculate the complete amount payable by the customer.
    const finalAmount =
      vehicleSubtotal - discount + serviceSubtotal;

    // Display the final amount before requesting payment.
    console.log(`\nFinal amount payable: $${finalAmount}`);

    let payment; // Declare the variable that will store the valid payment.

    // Repeat payment input until the customer pays the full final amount.
    while (true) {
      const answer = await rl.question("Enter payment amount: $");
      payment = Number(answer); // Convert the payment response to a number.

      // Reject text, negative values and other invalid payment amounts.
      if (!Number.isFinite(payment) || payment < 0) {
        console.log("Invalid payment. Enter a valid amount.");
        continue;
      }

      // Stop the loop once the payment covers the final amount.
      if (payment >= finalAmount) break;

      // Tell the customer how much money is still owed.
      console.log(
        `Payment is insufficient. You still owe $${(
          finalAmount - payment
        ).toFixed(2)}.`
      );
    }

    // Calculate the correct change after receiving sufficient payment.
    const change = payment - finalAmount;

    // Print the itemised CityDrive receipt.
    console.log("\n===== CITYDRIVE RENTAL RECEIPT =====");

    // Display one detailed cost line for every vehicle type.
    for (const item of vehicleItems) {
      console.log(
        `${item.name}: ${item.quantity} x $${item.rate} x ${rentalDays} days = $${item.lineCost}`
      );
    }

    // Display the optional-services heading.
    console.log("\nAdditional Services:");

    // Display each service's price, using $0 when it was not selected.
    for (const service of serviceItems) {
      const charge = service.selected ? service.price : 0;
      console.log(`${service.name}: $${charge}`);
    }

    // Display the complete monetary summary.
    console.log("\n-----------------------------------");
    console.log(`Vehicle rental total: $${vehicleSubtotal}`);
    console.log(`Additional services: $${serviceSubtotal}`);
    console.log(`Discount: $${discount}`);
    console.log(`Final amount: $${finalAmount}`);

    // Display the validated payment and correct change.
    console.log("-----------------------------------");
    console.log(`Payment received: $${payment.toFixed(2)}`);
    console.log(`Change: $${change.toFixed(2)}`);

    // Finish the receipt with the required thank-you message.
    console.log("\nThank you for choosing CityDrive!");
  } catch (error) {
    // Display an unexpected runtime error if one occurs.
    console.error(`Unexpected error: ${error.message}`);
  } finally {
    // Always close readline so Node.js can terminate normally.
    rl.close();
  }
}

// Start the asynchronous booking program.
main();