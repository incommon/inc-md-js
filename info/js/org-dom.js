/**
 * DOM helper for org.js
 *
 * @see http://enterprisejquery.com/2010/10/how-good-c-habits-can-encourage-bad-javascript-habits-part-1/
 */
(function ($) {
	"use strict";

	// insert organization metadata and lists of entities into the DOM
	$.insertListOrgEntities = function (org) {
		var i;

		// insert OrganizationDisplayName
		$('#org-displayName').text(org.displayName);

		// insert OrganizationURL
		$('#org-url').html(
			$('<a/>').attr('href', org.url).text(org.url)
		);

		// insert # of entities
		var num_idp_text = "";
		if (org.idps.length > 0) {
			num_idp_text = org.idps.length + ' IdP';
			if (org.idps.length > 1) { num_idp_text += 's'; }
		}
		var num_sp_text = "";
		if (org.sps.length > 0) {
			if (org.idps.length > 0) { num_idp_text += '; '; }
			num_sp_text = org.sps.length + ' SP';
			if (org.sps.length > 1) { num_sp_text += 's'; }
		}
		$('#num-entities').text(num_idp_text + num_sp_text);

		// insert IdPs
		if (org.idps.length > 0) {
			$('#idps').empty();
			if (org.idps.length > 1) {
				$('#heading-idps').append('s');
			}
			for (i = 0; i < org.idps.length; i += 1) {
				$('<div/>').html(
					$('<a/>').attr({
						'href': org.idps[i].getEntityInfoURL(),
						'class': 'entity_link'
					}).text(org.idps[i].getDefaultDisplayName())
				).appendTo('#idps');
			}
		}

		// insert SPs
		if (org.sps.length > 0) {
			$('#sps').empty();
			//if (org.sps.length > 0) {
			//	$('#heading-sps').append('s');
			//}
			for (i = 0; i < org.sps.length; i += 1) {
				$('<div/>').html(
					$('<a/>').attr({
						'href': org.sps[i].getEntityInfoURL(),
						'class': 'entity_link'
					}).text(org.sps[i].getDefaultDisplayName())
				).appendTo('#sps');
			}
		}
	};

}(jQuery));
