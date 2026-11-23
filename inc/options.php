<?php
/**
 * Site-Wide Settings page — plain Settings API, one array option
 * (hub_gsct2026_site_settings). Replaces the old ACF options page; read
 * values elsewhere in the theme with hub_gsct2026_get_setting( $key ).
 *
 * The Icons tab (SVG upload straight into img/icons/) from the ACF version
 * of this page is deliberately not ported here — deferred to a future
 * plugin rather than rebuilt as part of dropping ACF.
 *
 * Includes field types beyond plain text/email/url inputs — `textarea`/
 * `code` (multi-line values, e.g. a pasted vendor script), `checkbox`,
 * `gallery` (a fixed multi-image list, e.g. an accreditation badge row) and
 * `repeater` (genuinely repeating structured rows, e.g. a client-logo
 * list) — plus a generic tabs pattern once there are enough sections to
 * make one long scrolling page unwieldy. The Scripts tab's three raw markup
 * slots (`custom_head`, `custom_body_open`, `custom_body_close`), gated by
 * `custom_scripts_logged_out_only`, are printed unescaped by design — see
 * inc/head-tags.php.
 *
 * @package hub-gsct2026
 */

defined( 'ABSPATH' ) || exit;

/**
 * Option name for the single serialized settings array.
 *
 * @var string
 */
define( 'HUB_GSCT2026_SETTINGS_OPTION', 'hub_gsct2026_site_settings' );

/**
 * Read one Site-Wide Settings value.
 *
 * @param string $key     Setting key, e.g. 'ga_property'.
 * @param string $default Fallback if the key isn't set.
 * @return string
 */
function hub_gsct2026_get_setting( $key, $default = '' ) {
	$settings = get_option( HUB_GSCT2026_SETTINGS_OPTION, array() );
	return isset( $settings[ $key ] ) && '' !== $settings[ $key ] ? $settings[ $key ] : $default;
}

/**
 * Register the settings page, section, and fields.
 *
 * @return void
 */
function hub_gsct2026_register_settings_page() {
	add_menu_page(
		'Site-Wide Settings',
		'Site-Wide Settings',
		'edit_posts',
		'theme-general-settings',
		'hub_gsct2026_render_settings_page',
		'dashicons-admin-generic',
		80
	);

	register_setting( 'hub_gsct2026_settings', HUB_GSCT2026_SETTINGS_OPTION );

	add_settings_section( 'hub_gsct2026_documents', 'Documents', '__return_false', 'theme-general-settings' );
	add_settings_section( 'hub_gsct2026_general', 'General', '__return_false', 'theme-general-settings' );
	add_settings_section( 'hub_gsct2026_tracking', 'Tracking & Verification', '__return_false', 'theme-general-settings' );
	add_settings_section( 'hub_gsct2026_market_data', 'Market Data', '__return_false', 'theme-general-settings' );
	add_settings_section( 'hub_gsct2026_scripts', 'Scripts', '__return_false', 'theme-general-settings' );
	add_settings_section( 'hub_gsct2026_how_to_invest', 'How to Invest', '__return_false', 'theme-general-settings' );
	add_settings_section( 'hub_gsct2026_footer', 'Footer', '__return_false', 'theme-general-settings' );

	$fields = array(
		'email'                     => array(
			'label'   => 'Email',
			'type'    => 'email',
			'section' => 'hub_gsct2026_general',
		),
		'phone'                     => array(
			'label'   => 'Phone',
			'type'    => 'text',
			'section' => 'hub_gsct2026_general',
		),
		'investis_api_key'          => array(
			'label'       => 'Investis API Key',
			'type'        => 'text',
			'section'     => 'hub_gsct2026_market_data',
			'description' => 'Key for the market data API (Stats Banner share price). A HUB_INVESTIS_API_KEY wp-config.php constant takes precedence when both are set.',
		),
		'ga_property'               => array(
			'label'       => 'GA Property',
			'type'        => 'text',
			'section'     => 'hub_gsct2026_tracking',
			'placeholder' => 'G-XXXXXXX',
			'description' => 'Google Analytics measurement ID. Only fires for logged-out visitors.',
		),
		'gtm_property'              => array(
			'label'       => 'GTM Property',
			'type'        => 'text',
			'section'     => 'hub_gsct2026_tracking',
			'placeholder' => 'GTM-XXXXXXX',
			'description' => 'Google Tag Manager container ID. Only fires for logged-out visitors.',
		),
		'google_site_verification'  => array(
			'label'       => 'Google Site Verification',
			'type'        => 'text',
			'section'     => 'hub_gsct2026_tracking',
			'description' => 'Content value of the google-site-verification meta tag.',
		),
		'bing_site_verification'    => array(
			'label'       => 'Bing Site Verification',
			'type'        => 'text',
			'section'     => 'hub_gsct2026_tracking',
			'description' => 'Content value of the msvalidate.01 meta tag.',
		),
		'custom_head'               => array(
			'label'       => 'Head',
			'type'        => 'code',
			'section'     => 'hub_gsct2026_scripts',
			'description' => 'Printed in <head> after the managed GA/GTM tags. Paste vendor snippets verbatim, <script> tags and all — nothing is escaped or filtered.',
		),
		'custom_body_open'          => array(
			'label'       => 'Body Open',
			'type'        => 'code',
			'section'     => 'hub_gsct2026_scripts',
			'description' => 'Printed immediately after <body> opens, after the GTM noscript fallback. Where <noscript> tracking pixels belong.',
		),
		'custom_body_close'         => array(
			'label'       => 'Body Close',
			'type'        => 'code',
			'section'     => 'hub_gsct2026_scripts',
			'description' => 'Printed just before </body>. Use for anything that must not block rendering — chat widgets, late-loading embeds.',
		),
		'custom_scripts_logged_out_only' => array(
			'label'       => 'Logged-Out Visitors Only',
			'type'        => 'checkbox',
			'section'     => 'hub_gsct2026_scripts',
			'default'     => '1',
			'description' => 'On by default, matching GA/GTM — keeps the team\'s own traffic out of whatever these scripts measure. Untick if a slot holds something every visitor should see, e.g. a chat widget.',
		),
		'featured_documents'        => array(
			'label'       => 'Featured Documents',
			'type'        => 'repeater',
			'section'     => 'hub_gsct2026_documents',
			'sub_fields'  => array(
				'title' => array(
					'label' => 'Title',
					'type'  => 'text',
				),
				'source' => array(
					'label'   => 'Type',
					'type'    => 'select',
					'options' => array(
						'file' => 'File upload',
						'link' => 'External link',
					),
				),
				'file'  => array(
					'label'   => 'File',
					'header'  => 'File / Link',
					'type'    => 'file',
					'show_if' => array( 'source' => 'file' ),
				),
				'url'   => array(
					'label'   => 'External URL',
					'type'    => 'text',
					'show_if' => array( 'source' => 'link' ),
				),
				'date'  => array(
					'label' => 'Date',
					'type'  => 'text',
				),
			),
			'description' => 'The three cards on the Document Library hero. File type and size are derived from the file itself — only the date is typed in by hand (UK format, e.g. 15 Jan 2026). Choose "External link" for a document hosted elsewhere and paste a full URL: the card shows "View" with no type/size and opens in a new tab.',
		),
		'how_to_invest_title'       => array(
			'label'   => 'Title',
			'type'    => 'text',
			'section' => 'hub_gsct2026_how_to_invest',
		),
		'how_to_invest_intro'       => array(
			'label'   => 'Intro',
			'type'    => 'textarea',
			'section' => 'hub_gsct2026_how_to_invest',
		),
		'how_to_invest_logos'       => array(
			'label'       => 'Logos',
			'type'        => 'repeater',
			'section'     => 'hub_gsct2026_how_to_invest',
			'sub_fields'  => array(
				'logo' => array(
					'label' => 'Logo',
					'type'  => 'image',
				),
				'url'  => array(
					'label' => 'Link URL (optional)',
					'type'  => 'text',
				),
			),
			'description' => 'Platform/provider logos, shown in row order. Add a link URL to make the logo a link (opens in a new tab); leave it blank for a plain logo. Read with hub_gsct2026_get_how_to_invest_logos().',
		),
		'how_to_invest_link_text'   => array(
			'label'   => 'Link Text',
			'type'    => 'text',
			'section' => 'hub_gsct2026_how_to_invest',
		),
		'how_to_invest_link_url'    => array(
			'label'       => 'Link URL',
			'type'        => 'text',
			'section'     => 'hub_gsct2026_how_to_invest',
			'placeholder' => '/how-to-invest/',
			'description' => 'Relative (e.g. /how-to-invest/) or absolute URL — kept as text so relative paths validate.',
		),
		'how_to_invest_risk_title'  => array(
			'label'   => 'Risk Title',
			'type'    => 'text',
			'section' => 'hub_gsct2026_how_to_invest',
		),
		'how_to_invest_risk_wording' => array(
			'label'   => 'Risk Wording',
			'type'    => 'textarea',
			'section' => 'hub_gsct2026_how_to_invest',
		),
		'footer_tagline'            => array(
			'label'   => 'Tagline',
			'type'    => 'text',
			'section' => 'hub_gsct2026_footer',
		),
		'footer_colophon'           => array(
			'label'   => 'Colophon',
			'type'    => 'textarea',
			'section' => 'hub_gsct2026_footer',
		),
		'footer_disclaimers'        => array(
			'label'   => 'Disclaimers',
			'type'    => 'richtext',
			'section' => 'hub_gsct2026_footer',
		),
	);

	foreach ( $fields as $key => $field ) {
		add_settings_field(
			$key,
			$field['label'],
			'hub_gsct2026_render_settings_field',
			'theme-general-settings',
			$field['section'],
			array_merge( $field, array( 'key' => $key ) )
		);
	}
}
add_action( 'admin_menu', 'hub_gsct2026_register_settings_page' );

/**
 * Read a `repeater`-type setting as an array of row arrays.
 *
 * WordPress's Settings API stores whatever nested array structure the form
 * posts (no sanitize_callback is registered — see register_setting() above),
 * so rows survive as-is; this just guards the case where the key was never
 * set at all.
 *
 * @param string $key Setting key, e.g. 'featured_documents'.
 * @return array[]
 */
function hub_gsct2026_get_repeater_setting( $key ) {
	$rows = hub_gsct2026_get_setting( $key, array() );
	return is_array( $rows ) ? $rows : array();
}

/**
 * Read a `gallery`-type setting as an array of attachment IDs.
 *
 * Stored as a CSV string (see hub_gsct2026_render_gallery_field()) — order
 * is the display order.
 *
 * @param string $key Setting key, e.g. 'how_to_invest_logos'.
 * @return int[]
 */
function hub_gsct2026_get_gallery_setting( $key ) {
	$ids = array_filter( array_map( 'absint', explode( ',', hub_gsct2026_get_setting( $key ) ) ) );
	return array_values( $ids );
}

/**
 * Convert a legacy `gallery` CSV of attachment IDs into repeater rows.
 *
 * `how_to_invest_logos` used to be a gallery field (CSV string); it is now a
 * repeater of logo + link rows. Until the settings page is next saved the
 * stored value is still the old CSV, so readers and the admin field both go
 * through this to keep existing logos instead of showing an empty list.
 *
 * @param string $csv       e.g. "12,34,56".
 * @param string $image_key Repeater sub-field that holds the attachment ID.
 * @return array[]
 */
function hub_gsct2026_gallery_csv_to_rows( $csv, $image_key ) {
	$ids = array_filter( array_map( 'absint', explode( ',', (string) $csv ) ) );
	return array_map(
		static function ( $id ) use ( $image_key ) {
			return array( $image_key => $id );
		},
		array_values( $ids )
	);
}

/**
 * Read the How to Invest logos as an array of [ 'logo' => attachment ID,
 * 'url' => string ] rows, whether the stored value is the current repeater
 * array or the legacy gallery CSV. Rows with no logo are dropped.
 *
 * @return array[]
 */
function hub_gsct2026_get_how_to_invest_logos() {
	$value = hub_gsct2026_get_setting( 'how_to_invest_logos', array() );
	$rows  = is_array( $value ) ? $value : hub_gsct2026_gallery_csv_to_rows( $value, 'logo' );

	return array_values(
		array_filter(
			$rows,
			static function ( $row ) {
				return ! empty( $row['logo'] );
			}
		)
	);
}

/**
 * Enqueue the media modal and settings-page admin scripts, settings page only.
 *
 * @param string $hook_suffix Current admin page hook.
 * @return void
 */
function hub_gsct2026_settings_page_assets( $hook_suffix ) {
	if ( 'toplevel_page_theme-general-settings' !== $hook_suffix ) {
		return;
	}

	wp_enqueue_media();

	// filemtime() versioning (not the static theme Version): these are
	// hand-maintained admin scripts, and a static version serves stale JS
	// after deploys — exactly how the file-picker fix once went missing
	// upstream while the PHP was already current.
	$hub_admin_scripts = array(
		'hub-gallery-field'    => array( 'js/gallery-field.js', array( 'jquery' ) ),
		'hub-settings-repeater' => array( 'js/repeater-field.js', array( 'jquery' ) ),
		'hub-tabs'             => array( 'js/tabs.js', array() ),
	);

	foreach ( $hub_admin_scripts as $hub_handle => $hub_script ) {
		$hub_abs = get_stylesheet_directory() . '/' . $hub_script[0];

		if ( file_exists( $hub_abs ) ) {
			wp_enqueue_script(
				$hub_handle,
				get_stylesheet_directory_uri() . '/' . $hub_script[0],
				$hub_script[1],
				filemtime( $hub_abs ),
				true
			);
		}
	}
}
add_action( 'admin_enqueue_scripts', 'hub_gsct2026_settings_page_assets' );

/**
 * Render a single settings field — text/email/url input, a textarea, a
 * richtext classic editor, a gallery picker, or a generic repeater.
 *
 * @param array $args Field args: key, type, placeholder, description.
 * @return void
 */
function hub_gsct2026_render_settings_field( $args ) {
	if ( 'gallery' === $args['type'] ) {
		hub_gsct2026_render_gallery_field( $args );
		return;
	}

	if ( 'repeater' === $args['type'] ) {
		hub_gsct2026_render_repeater_field( $args );
		return;
	}

	if ( 'richtext' === $args['type'] ) {
		hub_gsct2026_render_richtext_field( $args );
		return;
	}

	if ( 'textarea' === $args['type'] || 'code' === $args['type'] ) {
		hub_gsct2026_render_textarea_field( $args );
		return;
	}

	if ( 'checkbox' === $args['type'] ) {
		hub_gsct2026_render_checkbox_field( $args );
		return;
	}

	$value = hub_gsct2026_get_setting( $args['key'] );
	?>
	<input
		type="<?php echo esc_attr( $args['type'] ); ?>"
		id="<?php echo esc_attr( $args['key'] ); ?>"
		name="<?php echo esc_attr( HUB_GSCT2026_SETTINGS_OPTION ); ?>[<?php echo esc_attr( $args['key'] ); ?>]"
		value="<?php echo esc_attr( $value ); ?>"
		placeholder="<?php echo esc_attr( $args['placeholder'] ?? '' ); ?>"
		class="regular-text"
	>
	<?php
	if ( ! empty( $args['description'] ) ) {
		?>
		<p class="description"><?php echo esc_html( $args['description'] ); ?></p>
		<?php
	}
}

/**
 * Render a `textarea`- or `code`-type field — for multi-line values like a
 * postal address or a pasted vendor script. `<input type="textarea">` is not
 * a real input type (browsers silently degrade it to a single-line
 * `type="text"`), so this needs its own branch rather than falling through to
 * the generic input above.
 *
 * `code` differs only in presentation — monospace, no spellcheck/autocorrect,
 * and taller by default. The stored value is a plain string either way;
 * nothing here decides whether it's escaped on output, that's the caller's
 * job (see inc/head-tags.php, which prints the script slots verbatim).
 *
 * @param array $args Field args: key, type, placeholder, rows, description.
 * @return void
 */
function hub_gsct2026_render_textarea_field( $args ) {
	$value   = hub_gsct2026_get_setting( $args['key'] );
	$is_code = 'code' === $args['type'];
	?>
	<textarea
		id="<?php echo esc_attr( $args['key'] ); ?>"
		name="<?php echo esc_attr( HUB_GSCT2026_SETTINGS_OPTION ); ?>[<?php echo esc_attr( $args['key'] ); ?>]"
		placeholder="<?php echo esc_attr( $args['placeholder'] ?? '' ); ?>"
		rows="<?php echo (int) ( $args['rows'] ?? ( $is_code ? 10 : 4 ) ); ?>"
		class="large-text"
		<?php if ( $is_code ) : ?>
		spellcheck="false"
		autocapitalize="off"
		autocomplete="off"
		style="font-family: Consolas, Monaco, monospace; font-size: 12px; white-space: pre; overflow-wrap: normal; overflow-x: auto;"
		<?php endif; ?>
	><?php echo esc_textarea( $value ); ?></textarea>
	<?php
	if ( ! empty( $args['description'] ) ) {
		?>
		<p class="description"><?php echo esc_html( $args['description'] ); ?></p>
		<?php
	}
}

/**
 * Render a `richtext`-type field — a full classic editor (wp_editor) for
 * values that need real formatting rather than plain paragraphs. Stored as
 * HTML like anything else; escape with wp_kses_post() on output.
 *
 * @param array $args Field args: key, rows, description.
 * @return void
 */
function hub_gsct2026_render_richtext_field( $args ) {
	$value = hub_gsct2026_get_setting( $args['key'] );
	wp_editor(
		$value,
		'hub_gsct2026_' . $args['key'],
		array(
			'textarea_name' => sprintf( '%s[%s]', HUB_GSCT2026_SETTINGS_OPTION, $args['key'] ),
			'textarea_rows' => $args['rows'] ?? 8,
			'media_buttons' => false,
		)
	);
	if ( ! empty( $args['description'] ) ) {
		?>
		<p class="description"><?php echo esc_html( $args['description'] ); ?></p>
		<?php
	}
}

/**
 * Render a `checkbox`-type field.
 *
 * An unticked checkbox posts nothing at all, which is indistinguishable from
 * "never saved" — so a paired hidden input submits '0' first and the checkbox
 * overwrites it with '1' when ticked. That's what makes a default-on checkbox
 * possible: absent means genuinely-never-saved (fall back to `default`),
 * '0' means deliberately unticked.
 *
 * Note this only works because hub_gsct2026_get_setting() treats '' as
 * unset but returns '0' as-is — and '0' is falsey in PHP, so callers can just
 * test the returned value.
 *
 * @param array $args Field args: key, label, default, description.
 * @return void
 */
function hub_gsct2026_render_checkbox_field( $args ) {
	$value = hub_gsct2026_get_setting( $args['key'], $args['default'] ?? '0' );
	$name  = sprintf( '%s[%s]', HUB_GSCT2026_SETTINGS_OPTION, $args['key'] );
	?>
	<input type="hidden" name="<?php echo esc_attr( $name ); ?>" value="0">
	<label>
		<input
			type="checkbox"
			id="<?php echo esc_attr( $args['key'] ); ?>"
			name="<?php echo esc_attr( $name ); ?>"
			value="1"
			<?php checked( '1', $value ); ?>
		>
		<?php echo esc_html( $args['checkbox_label'] ?? 'Enabled' ); ?>
	</label>
	<?php
	if ( ! empty( $args['description'] ) ) {
		?>
		<p class="description"><?php echo esc_html( $args['description'] ); ?></p>
		<?php
	}
}

/**
 * Render a `gallery`-type field — a hidden CSV-of-IDs input plus a
 * thumbnail strip, driven by core's native "Edit Gallery" frame
 * (wp.media.gallery.edit — the same UI as a Gallery block: hover-remove,
 * in-modal drag reorder, Add to Gallery panel).
 * Initial order is the media-modal selection order; after that, each
 * thumbnail is HTML5-draggable (see js/gallery-field.js) to reorder without
 * reopening the picker — dragging updates both the DOM order and the
 * hidden input's CSV value.
 *
 * @param array $args Field args: key, description.
 * @return void
 */
function hub_gsct2026_render_gallery_field( $args ) {
	$ids = hub_gsct2026_get_gallery_setting( $args['key'] );
	?>
	<div class="hub-gallery-field">
		<input
			type="hidden"
			id="<?php echo esc_attr( $args['key'] ); ?>"
			name="<?php echo esc_attr( HUB_GSCT2026_SETTINGS_OPTION ); ?>[<?php echo esc_attr( $args['key'] ); ?>]"
			value="<?php echo esc_attr( implode( ',', $ids ) ); ?>"
		>
		<ul class="hub-gallery-field__preview" style="display: flex; flex-wrap: wrap; gap: 8px; padding: 0; margin: 0 0 8px; list-style: none;">
			<?php
			foreach ( $ids as $id ) {
				$thumb = wp_get_attachment_image_src( $id, 'thumbnail' );
				if ( ! $thumb ) {
					continue;
				}
				?>
				<li draggable="true" data-id="<?php echo esc_attr( $id ); ?>" style="cursor: grab;"><img src="<?php echo esc_url( $thumb[0] ); ?>" alt="" style="width: 80px; height: 80px; object-fit: contain; background: #fff; border: 1px solid #ccc; pointer-events: none;"></li>
				<?php
			}
			?>
		</ul>
		<?php if ( ! empty( $ids ) ) : ?>
			<p class="description" style="margin-top: -4px;"><?php esc_html_e( 'Drag thumbnails to reorder.', 'hub-gsct2026' ); ?></p>
		<?php endif; ?>
		<p>
			<button type="button" class="button hub-gallery-field__select">Edit Gallery</button>
			<button type="button" class="button hub-gallery-field__clear">Clear</button>
		</p>
	</div>
	<?php
	if ( ! empty( $args['description'] ) ) {
		?>
		<p class="description"><?php echo esc_html( $args['description'] ); ?></p>
		<?php
	}
}

/**
 * Render a generic repeater field — rows of declaratively-configured
 * sub-fields (text, image or file), driven by js/repeater-field.js for
 * add/remove/reorder and per-row media selection.
 *
 * Row indexes in submitted field names don't need to be sequential — the
 * Settings API stores whatever nested array PHP builds from the posted
 * field names, and PHP preserves array insertion (= form field submission
 * = DOM) order regardless of the actual key values, so JS reordering rows
 * in the DOM is enough; nothing needs renumbering.
 *
 * @param array $args Field args: key, sub_fields, description.
 * @return void
 */
function hub_gsct2026_render_repeater_field( $args ) {
	$key        = $args['key'];
	$sub_fields = $args['sub_fields'];
	$rows       = hub_gsct2026_get_repeater_setting( $key );

	// Legacy gallery value (CSV of IDs) → rows, so the first save after the
	// gallery→repeater switch doesn't wipe the existing logos.
	if ( ! $rows && 'how_to_invest_logos' === $key ) {
		$rows = hub_gsct2026_gallery_csv_to_rows( hub_gsct2026_get_setting( $key ), 'logo' );
	}
	?>
	<div class="hub-settings-repeater" data-repeater-key="<?php echo esc_attr( $key ); ?>">
		<div style="display: flex; align-items: center; gap: 12px; padding: 0 12px; margin-bottom: 4px;">
			<span style="flex: none; width: 22px;"></span>
			<?php
			foreach ( $sub_fields as $sub_field ) {
				// Conditional fields share one column (only one is visible per
				// row): the first of the group names it via 'header', the rest
				// add no heading.
				if ( ! empty( $sub_field['show_if'] ) && empty( $sub_field['header'] ) ) {
					continue;
				}

				if ( 'image' === $sub_field['type'] ) {
					$width = 'flex: none; width: 64px;';
				} elseif ( 'select' === $sub_field['type'] ) {
					$width = 'flex: none; width: 130px;';
				} else {
					$width = 'flex: 1 1 0%; min-width: 0;';
				}
				$heading = $sub_field['header'] ?? $sub_field['label'];
				?>
			<span style="<?php echo esc_attr( $width ); ?> font-size: 12px; font-weight: 600; color: #1d2327;"><?php echo esc_html( $heading ); ?></span>
				<?php
			}
			?>
			<span style="flex: none; width: 92px;"></span>
		</div>
		<div class="hub-settings-repeater__rows">
			<?php
			$number = 0;
			foreach ( $rows as $index => $row ) {
				++$number;
				echo hub_gsct2026_render_repeater_row( $key, $index, $sub_fields, $row, $number ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- escaped internally.
			}
			?>
		</div>
		<template class="hub-settings-repeater__template">
			<?php echo hub_gsct2026_render_repeater_row( $key, '__INDEX__', $sub_fields, array(), 0 ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- escaped internally. ?>
		</template>
		<p>
			<button type="button" class="button button-primary hub-settings-repeater__add-row">Add row</button>
		</p>
	</div>
	<?php
	if ( ! empty( $args['description'] ) ) {
		?>
		<p class="description"><?php echo esc_html( $args['description'] ); ?></p>
		<?php
	}
}

/**
 * Render one repeater row's markup. Shared between already-saved rows and
 * the empty `<template>` row js/repeater-field.js clones for "Add row".
 *
 * @param string     $key        Repeater setting key.
 * @param int|string $index      Row index, or the literal '__INDEX__' placeholder.
 * @param array      $sub_fields Sub-field config: [ name => [ label, type ] ].
 * @param array      $row        Existing row values, keyed by sub-field name.
 * @param int        $number     1-based display position — purely visual, unrelated
 *                                to $index; js/repeater-field.js keeps it in sync
 *                                with DOM order after any add/remove/move.
 * @return string
 */
function hub_gsct2026_render_repeater_row( $key, $index, $sub_fields, $row, $number ) {
	ob_start();
	?>
	<div class="hub-settings-repeater__row" style="display: flex; align-items: flex-end; gap: 12px; border: 1px solid #ccc; padding: 12px; margin-bottom: 8px;">
		<span
			class="hub-settings-repeater__number"
			style="flex: none; align-self: center; display: flex; align-items: center; justify-content: center; width: 22px; height: 22px; border-radius: 50%; background: #f0f0f1; font-size: 12px; font-weight: 600; color: #50575e;"
		><?php echo (int) $number; ?></span>
		<?php
		foreach ( $sub_fields as $sub_key => $sub_field ) {
			$name  = sprintf( '%s[%s][%s][%s]', HUB_GSCT2026_SETTINGS_OPTION, $key, $index, $sub_key );
			$value = $row[ $sub_key ] ?? '';

			// Conditional field: wrapped so js/repeater-field.js can show/hide
			// it from the sibling field it depends on.
			$show_if = $sub_field['show_if'] ?? array();
			if ( $show_if ) {
				ob_start();
			}

			if ( 'select' === $sub_field['type'] ) {
				if ( '' === $value ) {
					$value = (string) array_key_first( $sub_field['options'] );
				}
				?>
			<select
				class="hub-settings-repeater__select"
				style="flex: none; width: 130px;"
				aria-label="<?php echo esc_attr( $sub_field['label'] ); ?>"
				name="<?php echo esc_attr( $name ); ?>"
			>
				<?php
				foreach ( $sub_field['options'] as $option_value => $option_label ) {
					?>
				<option value="<?php echo esc_attr( $option_value ); ?>"<?php selected( $value, (string) $option_value ); ?>><?php echo esc_html( $option_label ); ?></option>
					<?php
				}
				?>
			</select>
				<?php
			} elseif ( 'image' === $sub_field['type'] ) {
				$thumb = $value ? wp_get_attachment_image_src( absint( $value ), 'thumbnail' ) : false;
				?>
			<div
				class="hub-settings-repeater__image"
				style="flex: none; position: relative; width: 64px; height: 64px; background: #fff; border: 1px solid #ccc;"
			>
				<img
					src="<?php echo $thumb ? esc_url( $thumb[0] ) : ''; ?>"
					alt=""
					style="width: 100%; height: 100%; object-fit: contain; display: <?php echo $thumb ? 'block' : 'none'; ?>;"
				>
				<input
					type="hidden"
					class="hub-settings-repeater__image-input"
					name="<?php echo esc_attr( $name ); ?>"
					value="<?php echo esc_attr( $value ); ?>"
				>
				<div style="position: absolute; inset: auto 0 0 0; display: flex; background: rgba(0, 0, 0, 0.6);">
					<button
						type="button"
						class="hub-settings-repeater__select-image"
						data-select-label="Select <?php echo esc_attr( $sub_field['label'] ); ?>"
						title="<?php echo esc_attr( ( $thumb ? 'Replace ' : 'Select ' ) . $sub_field['label'] ); ?>"
						style="flex: 1; background: none; border: none; color: #fff; cursor: pointer; padding: 2px 0; font-size: 11px; line-height: 1;"
					>&#9998;</button>
					<button
						type="button"
						class="hub-settings-repeater__clear-image"
						title="Clear"
						style="flex: 1; background: none; border: none; color: #fff; cursor: pointer; padding: 2px 0; font-size: 13px; line-height: 1; <?php echo $thumb ? '' : 'display: none;'; ?>"
					>&times;</button>
				</div>
			</div>
				<?php
			} elseif ( 'file' === $sub_field['type'] ) {
				$file_name = $value ? basename( get_attached_file( absint( $value ) ) ) : '';
				?>
			<div
				class="hub-settings-repeater__file"
				style="flex: 1 1 0%; min-width: 0;"
			>
				<span
					class="hub-settings-repeater__file-name"
					style="display: block; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; font-size: 12px; margin-bottom: 4px;"
				><?php echo $file_name ? esc_html( $file_name ) : 'No file selected.'; ?></span>
				<input
					type="hidden"
					class="hub-settings-repeater__image-input"
					name="<?php echo esc_attr( $name ); ?>"
					value="<?php echo esc_attr( $value ); ?>"
				>
				<button
					type="button"
					class="button hub-settings-repeater__select-image"
					data-select-label="Select <?php echo esc_attr( $sub_field['label'] ); ?>"
					data-button-text="Use this file"
				>Select file</button>
				<button
					type="button"
					class="button hub-settings-repeater__clear-image"
					<?php echo $file_name ? '' : 'style="display: none;"'; ?>
				>Clear</button>
			</div>
				<?php
			} else {
				?>
			<input
				type="text"
				class="regular-text"
				style="flex: 1 1 0%; min-width: 0; width: 100%;"
				aria-label="<?php echo esc_attr( $sub_field['label'] ); ?>"
				name="<?php echo esc_attr( $name ); ?>"
				value="<?php echo esc_attr( $value ); ?>"
			>
				<?php
			}

			if ( $show_if ) {
				$inner = ob_get_clean();
				printf(
					'<div class="hub-settings-repeater__conditional" style="flex: 1 1 0%%; min-width: 0;" data-show-if-field="%s" data-show-if-value="%s">%s</div>',
					esc_attr( (string) key( $show_if ) ),
					esc_attr( (string) current( $show_if ) ),
					$inner // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- markup built and escaped above.
				);
			}
		}
		?>
		<div class="hub-settings-repeater__row-actions" style="flex: none; display: flex; gap: 4px;">
			<button type="button" class="button hub-settings-repeater__move-up" title="Move up">&#9650;</button>
			<button type="button" class="button hub-settings-repeater__move-down" title="Move down">&#9660;</button>
			<button type="button" class="button hub-settings-repeater__remove-row" title="Remove">&times;</button>
		</div>
	</div>
	<?php
	return ob_get_clean();
}

/**
 * Settings page HTML — one tab per registered section, using
 * js/tabs.js's generic [data-tabs] contract (see that file's docblock)
 * rather than anything Settings-API-specific, so the same markup pattern
 * can be reused wherever tabs are next needed, including a future
 * block-editor equivalent.
 *
 * Replaces do_settings_sections() with a manual per-section loop — that
 * function always renders every section for a page in one continuous flow,
 * with no way to render one section at a time into its own tab panel.
 *
 * @return void
 */
function hub_gsct2026_render_settings_page() {
	global $wp_settings_sections;

	$sections = $wp_settings_sections['theme-general-settings'] ?? array();
	?>
	<div class="wrap">
		<h1>Site-Wide Settings</h1>
		<form action="options.php" method="post">
			<?php settings_fields( 'hub_gsct2026_settings' ); ?>
			<div class="hub-tabs" data-tabs>
				<h2 class="nav-tab-wrapper" data-tabs-nav>
					<?php
					$is_first = true;
					foreach ( $sections as $section_id => $section ) {
						$class = 'nav-tab' . ( $is_first ? ' nav-tab-active' : '' );
						?>
					<a href="#" class="<?php echo esc_attr( $class ); ?>" data-tabs-target="<?php echo esc_attr( $section_id ); ?>"><?php echo esc_html( $section['title'] ); ?></a>
						<?php
						$is_first = false;
					}
					?>
				</h2>
				<?php
				$is_first = true;
				foreach ( $sections as $section_id => $section ) {
					?>
				<div class="hub-tabs__panel" data-tabs-panel="<?php echo esc_attr( $section_id ); ?>" style="padding-top: 20px;" <?php echo $is_first ? '' : 'hidden'; ?>>
					<?php
					if ( is_callable( $section['callback'] ) ) {
						call_user_func( $section['callback'], $section );
					}
					?>
					<table class="form-table" role="presentation">
						<?php do_settings_fields( 'theme-general-settings', $section_id ); ?>
					</table>
				</div>
					<?php
					$is_first = false;
				}
				?>
			</div>
			<?php submit_button(); ?>
		</form>
	</div>
	<?php
}
