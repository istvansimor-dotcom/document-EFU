CREATE TABLE `audit_results` (
	`id` int AUTO_INCREMENT NOT NULL,
	`audit_id` int NOT NULL,
	`efu_total` int NOT NULL,
	`efu_delivered` int NOT NULL,
	`ume` int NOT NULL,
	`flr` int NOT NULL,
	`mroi` int NOT NULL,
	`delta_efu` int,
	`efu_e_invested` int,
	`metabolic_filter_level` enum('L1','L2','L3','excluded') NOT NULL,
	`classification` enum('regenerative','supportive','parasitic') NOT NULL,
	`created_at` timestamp NOT NULL DEFAULT (now()),
	`updated_at` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `audit_results_id` PRIMARY KEY(`id`),
	CONSTRAINT `audit_results_audit_id_unique` UNIQUE(`audit_id`)
);
--> statement-breakpoint
CREATE TABLE `audits` (
	`id` int AUTO_INCREMENT NOT NULL,
	`project_id` int NOT NULL,
	`user_id` int NOT NULL,
	`phase` enum('baseline','intervention','remeasurement','completed') NOT NULL DEFAULT 'baseline',
	`start_date` timestamp NOT NULL,
	`end_date` timestamp,
	`status` enum('active','paused','completed','cancelled') NOT NULL DEFAULT 'active',
	`notes` text,
	`created_at` timestamp NOT NULL DEFAULT (now()),
	`updated_at` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `audits_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `biophysical_data` (
	`id` int AUTO_INCREMENT NOT NULL,
	`audit_id` int NOT NULL,
	`data_type` enum('energy','water','food','waste','work_hours') NOT NULL,
	`value` int NOT NULL,
	`unit` varchar(32) NOT NULL,
	`source` varchar(255),
	`recorded_at` timestamp NOT NULL DEFAULT (now()),
	`created_at` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `biophysical_data_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `cews_alerts` (
	`id` int AUTO_INCREMENT NOT NULL,
	`project_id` int NOT NULL,
	`alert_type` enum('ume_low','mroi_low','flr_high','anomaly','threshold_crossed') NOT NULL,
	`threshold` int NOT NULL,
	`current_value` int NOT NULL,
	`severity` enum('info','warning','critical') NOT NULL DEFAULT 'warning',
	`acknowledged` int NOT NULL DEFAULT 0,
	`acknowledged_at` timestamp,
	`created_at` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `cews_alerts_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `metabolic_filters` (
	`id` int AUTO_INCREMENT NOT NULL,
	`audit_id` int NOT NULL,
	`level` enum('L1','L2','L3') NOT NULL,
	`assessment` text,
	`passed` int NOT NULL DEFAULT 0,
	`created_at` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `metabolic_filters_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `projects` (
	`id` int AUTO_INCREMENT NOT NULL,
	`user_id` int NOT NULL,
	`name` varchar(255) NOT NULL,
	`description` text,
	`location` varchar(255),
	`latitude` int,
	`longitude` int,
	`population_served` int,
	`project_type` enum('city','district','facility','farm','other') NOT NULL DEFAULT 'city',
	`status` enum('active','archived','draft') NOT NULL DEFAULT 'draft',
	`created_at` timestamp NOT NULL DEFAULT (now()),
	`updated_at` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `projects_id` PRIMARY KEY(`id`)
);
