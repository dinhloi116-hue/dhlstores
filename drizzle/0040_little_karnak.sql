CREATE TABLE `download_email_resends` (
	`id` int AUTO_INCREMENT NOT NULL,
	`orderId` int NOT NULL,
	`userId` int NOT NULL,
	`email` varchar(320) NOT NULL,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `download_email_resends_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE INDEX `download_email_resends_order_idx` ON `download_email_resends` (`orderId`,`createdAt`);--> statement-breakpoint
CREATE INDEX `download_email_resends_user_idx` ON `download_email_resends` (`userId`,`createdAt`);