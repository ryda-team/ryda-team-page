CREATE TABLE `catalog_admins` (
	`email` text PRIMARY KEY NOT NULL,
	`granted_by` text NOT NULL
);
--> statement-breakpoint
CREATE TABLE `catalog_entries` (
	`kind` text NOT NULL,
	`id` text NOT NULL,
	`revision` integer NOT NULL,
	`payload` text NOT NULL,
	PRIMARY KEY(`kind`, `id`)
);
