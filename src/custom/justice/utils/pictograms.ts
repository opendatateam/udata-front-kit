// no-inline: small svgs would be inlined as data URIs in builds, rendered through another path than `<use href>`
import Base from '@gouvfr/dsfr/dist/artwork/pictograms/buildings/base.svg?no-inline'
import School from '@gouvfr/dsfr/dist/artwork/pictograms/buildings/school.svg?no-inline'
import Calendar from '@gouvfr/dsfr/dist/artwork/pictograms/digital/calendar.svg?no-inline'
import HumanCooperation from '@gouvfr/dsfr/dist/artwork/pictograms/environment/human-cooperation.svg?no-inline'
import Justice from '@gouvfr/dsfr/dist/artwork/pictograms/institutions/justice.svg?no-inline'
import Compass from '@gouvfr/dsfr/dist/artwork/pictograms/map/compass.svg?no-inline'

// DSFR pictograms, referenced by a thématique's `pictogram` key in the justice config
export const pictograms: Record<string, string> = {
  base: Base,
  calendar: Calendar,
  compass: Compass,
  'human-cooperation': HumanCooperation,
  justice: Justice,
  school: School
}
