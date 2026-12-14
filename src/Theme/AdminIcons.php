<?php
declare( strict_types=1 );

namespace Lipe\Lib\Theme;

/**
 * Admin icons registered in the `core-admin` collection.
 *
 * Usable with `add_menu_page()`, `register_post_type()` and
 * `WP_Admin_Bar::add_node()` icons in WP 7.2+.
 *
 * @link     https://make.wordpress.org/core/2026/11/05/svg-icons-in-the-admin-bar-and-menu-in-wordpress-7-2/
 * @link     https://wordpress.github.io/gutenberg/?path=/story/icons-icon--library
 *
 * @requires WP 7.2+
 *
 * @author   Mat Lipe
 * @since    6.1.0
 */
enum AdminIcons: string {
	use RegisteredIcons;

	case ARROW_DOWN          = 'core-admin/arrow-down';
	case ARROW_LEFT          = 'core-admin/arrow-left';
	case ARROW_RIGHT         = 'core-admin/arrow-right';
	case ARROW_UP            = 'core-admin/arrow-up';
	case ASTERISK            = 'core-admin/asterisk';
	case AUDIO               = 'core-admin/audio';
	case BACKUP              = 'core-admin/backup';
	case BELL                = 'core-admin/bell';
	case BLOCK_DEFAULT       = 'core-admin/block-default';
	case BRUSH               = 'core-admin/brush';
	case BUTTON              = 'core-admin/button';
	case CALENDAR            = 'core-admin/calendar';
	case CAPTURE_PHOTO       = 'core-admin/capture-photo';
	case CAPTURE_VIDEO       = 'core-admin/capture-video';
	case CART                = 'core-admin/cart';
	case CATEGORY            = 'core-admin/category';
	case CAUTION             = 'core-admin/caution';
	case CHART_BAR           = 'core-admin/chart-bar';
	case CHECK               = 'core-admin/check';
	case CHEVRON_DOWN        = 'core-admin/chevron-down';
	case CHEVRON_DOWN_SMALL  = 'core-admin/chevron-down-small';
	case CHEVRON_LEFT        = 'core-admin/chevron-left';
	case CHEVRON_LEFT_SMALL  = 'core-admin/chevron-left-small';
	case CHEVRON_RIGHT       = 'core-admin/chevron-right';
	case CHEVRON_RIGHT_SMALL = 'core-admin/chevron-right-small';
	case CHEVRON_UP          = 'core-admin/chevron-up';
	case CHEVRON_UP_DOWN     = 'core-admin/chevron-up-down';
	case CHEVRON_UP_SMALL    = 'core-admin/chevron-up-small';
	case CLOSE               = 'core-admin/close';
	case CLOUD               = 'core-admin/cloud';
	case CLOUD_UPLOAD        = 'core-admin/cloud-upload';
	case CODE                = 'core-admin/code';
	case COG                 = 'core-admin/cog';
	case COLUMNS             = 'core-admin/columns';
	case COMMENT             = 'core-admin/comment';
	case COVER               = 'core-admin/cover';
	case CROP                = 'core-admin/crop';
	case CURRENCY_DOLLAR     = 'core-admin/currency-dollar';
	case DASHBOARD           = 'core-admin/dashboard';
	case DATABASE            = 'core-admin/database';
	case DESKTOP             = 'core-admin/desktop';
	case DOWNLOAD            = 'core-admin/download';
	case ENVELOPE            = 'core-admin/envelope';
	case ERROR               = 'core-admin/error';
	case EXTERNAL            = 'core-admin/external';
	case FILE                = 'core-admin/file';
	case FLIP_HORIZONTAL     = 'core-admin/flip-horizontal';
	case FLIP_VERTICAL       = 'core-admin/flip-vertical';
	case FOLDER              = 'core-admin/folder';
	case FUNNEL              = 'core-admin/funnel';
	case GALLERY             = 'core-admin/gallery';
	case GLOBE               = 'core-admin/globe';
	case GRID                = 'core-admin/grid';
	case HEADING             = 'core-admin/heading';
	case HELP                = 'core-admin/help';
	case HOME                = 'core-admin/home';
	case IMAGE               = 'core-admin/image';
	case INFO                = 'core-admin/info';
	case INSTITUTION         = 'core-admin/institution';
	case KEY                 = 'core-admin/key';
	case LANGUAGE            = 'core-admin/language';
	case LAYOUT              = 'core-admin/layout';
	case LINK                = 'core-admin/link';
	case LOCK                = 'core-admin/lock';
	case MAP_MARKER          = 'core-admin/map-marker';
	case MEDIA               = 'core-admin/media';
	case MEGAPHONE           = 'core-admin/megaphone';
	case MENU                = 'core-admin/menu';
	case MOBILE              = 'core-admin/mobile';
	case MORE_HORIZONTAL     = 'core-admin/more-horizontal';
	case NEXT                = 'core-admin/next';
	case PAGE                = 'core-admin/page';
	case PARAGRAPH           = 'core-admin/paragraph';
	case PAUSE               = 'core-admin/pause';
	case PAYMENT             = 'core-admin/payment';
	case PENCIL              = 'core-admin/pencil';
	case PEOPLE              = 'core-admin/people';
	case PIN                 = 'core-admin/pin';
	case PLAY                = 'core-admin/play';
	case PLUGINS             = 'core-admin/plugins';
	case PLUS                = 'core-admin/plus';
	case PLUS_CIRCLE         = 'core-admin/plus-circle';
	case POST_COMMENTS       = 'core-admin/post-comments';
	case PREVIOUS            = 'core-admin/previous';
	case PUBLISHED           = 'core-admin/published';
	case QUOTE               = 'core-admin/quote';
	case REACTION            = 'core-admin/reaction';
	case RECEIPT             = 'core-admin/receipt';
	case REPEAT              = 'core-admin/repeat';
	case ROTATE_LEFT         = 'core-admin/rotate-left';
	case ROTATE_RIGHT        = 'core-admin/rotate-right';
	case RSS                 = 'core-admin/rss';
	case SEARCH              = 'core-admin/search';
	case SETTINGS            = 'core-admin/settings';
	case SHARE               = 'core-admin/share';
	case SHIELD              = 'core-admin/shield';
	case SHUFFLE             = 'core-admin/shuffle';
	case SITES               = 'core-admin/sites';
	case SKIP_BACK           = 'core-admin/skip-back';
	case SKIP_FORWARD        = 'core-admin/skip-forward';
	case STAR_EMPTY          = 'core-admin/star-empty';
	case STAR_FILLED         = 'core-admin/star-filled';
	case STAR_HALF           = 'core-admin/star-half';
	case STORE               = 'core-admin/store';
	case TABLE               = 'core-admin/table';
	case TABLET              = 'core-admin/tablet';
	case TAG                 = 'core-admin/tag';
	case THUMBS_DOWN         = 'core-admin/thumbs-down';
	case THUMBS_UP           = 'core-admin/thumbs-up';
	case TIP                 = 'core-admin/tip';
	case TOOL                = 'core-admin/tool';
	case TRASH               = 'core-admin/trash';
	case TRENDING_UP         = 'core-admin/trending-up';
	case UNLOCK              = 'core-admin/unlock';
	case UPDATE              = 'core-admin/update';
	case UPLOAD              = 'core-admin/upload';
	case WORDPRESS           = 'core-admin/wordpress';


	/**
	 * Get the registered icon data in a way which handles WP versions
	 * and missing icons gracefully.
	 *
	 * @return ?array{content: string, path: string}
	 */
	protected function get_icon_config(): ?array {
		if ( ! \function_exists( 'wp_is_valid_icon_name' ) || ! \class_exists( \WP_Icons_Registry::class ) ) {
			_doing_it_wrong( __METHOD__, esc_html( 'WP 7.2+ is required to use Admin_Icons.' ), '6.1.0' );
			return null;
		}

		$svg = \WP_Icons_Registry::get_instance()->get_registered_icon( $this->value );
		if ( null === $svg ) {
			_doing_it_wrong( __METHOD__, esc_html( "Icon {$this->value} not found." ), '6.1.0' );
			return null;
		}

		if ( '' === $svg['content'] ) {
			_doing_it_wrong( __METHOD__, esc_html( "Icon {$this->value} has no content." ), '6.1.0' );
			return null;
		}

		return [
			'content' => $svg['content'] ?? '',
			'path'    => $svg['file_path'] ?? '',
		];
	}
}
