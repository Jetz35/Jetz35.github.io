CREATE TABLE `players` (
	`id` integer PRIMARY KEY NOT NULL,
	`room` text NOT NULL,
	`token` text NOT NULL,
	`name` text NOT NULL,
	`team` integer NOT NULL,
	`moves` integer DEFAULT 0 NOT NULL,
	FOREIGN KEY (`room`) REFERENCES `rooms`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE UNIQUE INDEX `players_room_token_unique` ON `players` (`room`,`token`);--> statement-breakpoint
CREATE UNIQUE INDEX `players_room_name_unique` ON `players` (`room`,`name`);--> statement-breakpoint
CREATE TABLE `rooms` (
	`id` text PRIMARY KEY NOT NULL,
	`host` text NOT NULL,
	`capacity` integer NOT NULL,
	`groups` integer NOT NULL,
	`expires` integer NOT NULL
);
--> statement-breakpoint
CREATE INDEX `expiry` ON `rooms` (`expires`);