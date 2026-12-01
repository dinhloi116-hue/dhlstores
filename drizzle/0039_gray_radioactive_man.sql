ALTER TABLE `orders` ADD `customerEmail` varchar(320);--> statement-breakpoint
ALTER TABLE `orders` ADD `confirmationEmailClaimedAt` timestamp;--> statement-breakpoint
ALTER TABLE `orders` ADD `confirmationEmailSentAt` timestamp;